import csv
import io
from datetime import date, datetime, timedelta
from decimal import Decimal, InvalidOperation

from django.db.models import Avg, Count, Q, Sum
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import User
from apps.accounts.permissions import IsOrgAdmin
from .models import (
    PaymentAccount, PaymentAuditEvent, PaymentRequest, PaymentTransaction,
    PaymentVerificationEvent, Receipt,
)
from .serializers import (
    PaymentAccountSerializer, PaymentAuditEventSerializer, PaymentRequestSerializer,
    PaymentTransactionSerializer, PaymentVerificationEventSerializer,
)
from .services import audit, process_webhook, reconcile_report_rows

FINANCE_ROLES = {User.ROLE_ORG_OWNER, User.ROLE_ORG_ADMIN, "finance_manager", "auditor"}
WRITE_ROLES = {User.ROLE_ORG_OWNER, User.ROLE_ORG_ADMIN, "finance_manager"}


class IsFinanceReader(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u.is_authenticated and u.organization_id and u.role in FINANCE_ROLES)


class IsFinanceWriter(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u.is_authenticated and u.organization_id and u.role in WRITE_ROLES)


class OrgScopedMixin:
    def get_queryset(self):
        qs = super().get_queryset()
        u = self.request.user
        if u.role == User.ROLE_SUPER_ADMIN:
            return qs
        return qs.filter(organization_id=u.organization_id)


class PaymentAccountViewSet(OrgScopedMixin, viewsets.ModelViewSet):
    queryset = PaymentAccount.objects.all()
    serializer_class = PaymentAccountSerializer
    permission_classes = [IsAuthenticated, IsFinanceReader]

    def get_queryset(self):
        return super().get_queryset().select_related("organization")

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy", "set_default", "toggle"):
            return [IsAuthenticated(), IsFinanceWriter()]
        return [IsAuthenticated(), IsFinanceReader()]

    def perform_create(self, serializer):
        org = self.request.user.organization
        account = serializer.save(organization=org, created_by=self.request.user)
        if account.is_default:
            PaymentAccount.objects.filter(organization=org).exclude(pk=account.pk).update(is_default=False)
        audit(org, self.request.user, "payment_account.created", "payment_account", account.id,
              provider=account.provider, label=account.label)

    def perform_update(self, serializer):
        account = serializer.save()
        if account.is_default:
            PaymentAccount.objects.filter(organization=account.organization).exclude(pk=account.pk).update(is_default=False)
        audit(account.organization, self.request.user, "payment_account.updated", "payment_account", account.id,
              provider=account.provider, label=account.label)

    def perform_destroy(self, instance):
        audit(instance.organization, self.request.user, "payment_account.removed", "payment_account", instance.id,
              provider=instance.provider, label=instance.label)
        instance.delete()

    @action(detail=True, methods=["post"])
    def set_default(self, request, pk=None):
        account = self.get_object()
        PaymentAccount.objects.filter(organization=account.organization).update(is_default=False)
        account.is_default = True
        account.save(update_fields=["is_default"])
        audit(account.organization, request.user, "payment_account.default_set", "payment_account", account.id)
        return Response(self.get_serializer(account).data)

    @action(detail=True, methods=["post"])
    def toggle(self, request, pk=None):
        account = self.get_object()
        account.is_enabled = not account.is_enabled
        account.save(update_fields=["is_enabled"])
        audit(account.organization, request.user, "payment_account.toggled", "payment_account", account.id,
              enabled=account.is_enabled)
        return Response(self.get_serializer(account).data)


class PaymentRequestViewSet(OrgScopedMixin, viewsets.ModelViewSet):
    queryset = PaymentRequest.objects.all()
    serializer_class = PaymentRequestSerializer
    permission_classes = [IsAuthenticated, IsFinanceReader]

    def get_queryset(self):
        return super().get_queryset().select_related("account")

    def get_permissions(self):
        if self.action in ("create", "destroy"):
            return [IsAuthenticated(), IsFinanceWriter()]
        return [IsAuthenticated(), IsFinanceReader()]

    def perform_create(self, serializer):
        org = self.request.user.organization
        account = serializer.validated_data.get("account") or PaymentAccount.objects.filter(
            organization=org, is_enabled=True).order_by("-is_default").first()
        req = serializer.save(organization=org, created_by=self.request.user, account=account)
        audit(org, self.request.user, "payment_request.created", "payment_request", req.id,
              reference=req.reference, amount=str(req.amount or ""))


class PaymentTransactionViewSet(OrgScopedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = PaymentTransaction.objects.all()
    serializer_class = PaymentTransactionSerializer
    permission_classes = [IsAuthenticated, IsFinanceReader]

    def get_queryset(self):
        qs = super().get_queryset().select_related("request", "receipt")
        p = self.request.query_params
        if p.get("date_from"):
            qs = qs.filter(paid_at__date__gte=p["date_from"])
        if p.get("date_to"):
            qs = qs.filter(paid_at__date__lte=p["date_to"])
        if p.get("method"):
            qs = qs.filter(method__iexact=p["method"])
        if p.get("provider"):
            qs = qs.filter(provider=p["provider"])
        if p.get("amount_min"):
            qs = qs.filter(amount__gte=p["amount_min"])
        if p.get("amount_max"):
            qs = qs.filter(amount__lte=p["amount_max"])
        if p.get("payer"):
            qs = qs.filter(payer_name__icontains=p["payer"])
        if p.get("q"):
            qs = qs.filter(Q(transaction_id__icontains=p["q"]) | Q(utr__icontains=p["q"]))
        return qs

    @action(detail=False, methods=["get"])
    def summary(self, request):
        qs = self.get_queryset()
        today = timezone.localdate()
        month_start = today.replace(day=1)
        agg = qs.aggregate(total=Sum("amount"), count=Count("id"), avg=Avg("amount"))
        by_method = list(qs.values("method").annotate(count=Count("id"), total=Sum("amount")).order_by("-total"))
        return Response({
            "total_verified_payments": agg["count"] or 0,
            "total_amount_received": str(agg["total"] or Decimal("0.00")),
            "today_collections": str(qs.filter(paid_at__date=today).aggregate(s=Sum("amount"))["s"] or Decimal("0.00")),
            "month_collections": str(qs.filter(paid_at__date__gte=month_start).aggregate(s=Sum("amount"))["s"] or Decimal("0.00")),
            "average_transaction_amount": str((agg["avg"] or Decimal("0.00")).quantize(Decimal("0.01"))),
            "by_method": by_method,
        })

    @action(detail=False, methods=["get"])
    def export(self, request):
        qs = self.get_queryset()
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(["Transaction ID", "UTR", "Amount", "Payer Name", "Payer UPI", "Receiver",
                         "Method", "Paid At", "Verified At", "Verification Source", "Status"])
        for t in qs:
            writer.writerow([t.transaction_id, t.utr, t.amount, t.payer_name, t.payer_upi,
                             t.receiver_name, t.method, t.paid_at.isoformat(), t.verified_at.isoformat(),
                             t.verification_source, t.status])
        audit(request.user.organization, request.user, "payment_report.exported", "payment_transaction", "",
              count=qs.count())
        resp = HttpResponse(buf.getvalue(), content_type="text/csv")
        resp["Content-Disposition"] = 'attachment; filename="verified-payments.csv"'
        return resp

    @action(detail=True, methods=["get"])
    def receipt(self, request, pk=None):
        txn = self.get_object()
        receipt = getattr(txn, "receipt", None)
        if not receipt:
            receipt = Receipt.objects.create(transaction=txn, generated_by=request.user, snapshot={})
        audit(txn.organization, request.user, "receipt.viewed", "payment_transaction", txn.id,
              transaction_ref=txn.transaction_id)
        return Response({"receipt_no": receipt.receipt_no, "generated_at": receipt.generated_at,
                         "transaction": self.get_serializer(txn).data})


class PaymentAuditEventViewSet(OrgScopedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = PaymentAuditEvent.objects.all()
    serializer_class = PaymentAuditEventSerializer
    permission_classes = [IsAuthenticated, IsFinanceReader]

    def get_queryset(self):
        return super().get_queryset().select_related("actor")


class PaymentVerificationEventViewSet(OrgScopedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = PaymentVerificationEvent.objects.all()
    serializer_class = PaymentVerificationEventSerializer
    permission_classes = [IsAuthenticated, IsFinanceReader]

    def get_queryset(self):
        return super().get_queryset()


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsFinanceWriter])
def reconcile(request):
    """Import merchant/bank report rows (JSON list) and match them."""
    rows = request.data.get("rows")
    if not isinstance(rows, list):
        return Response({"error": "rows must be a list"}, status=400)
    result = reconcile_report_rows(request.user.organization, rows, actor=request.user)
    audit(request.user.organization, request.user, "payment_report.reconciled", "payment_transaction", "",
          **result)
    return Response(result)


@api_view(["POST"])
@permission_classes([AllowAny])
def webhook(request, provider):
    raw = request.body
    headers = {k: v for k, v in request.headers.items()}
    code, body = process_webhook(provider, raw, headers)
    return Response(body, status=code)


@api_view(["GET"])
@permission_classes([AllowAny])
def public_payment_request(request, reference):
    req = PaymentRequest.objects.filter(reference=reference).select_related("organization", "account").first()
    if not req:
        return Response({"error": "Payment request not found"}, status=404)
    account = req.account
    return Response({
        "reference": req.reference,
        "organization": req.organization.name,
        "amount": str(req.amount) if req.amount is not None else None,
        "purpose": req.purpose,
        "status": req.status,
        "provider": account.provider if account else "",
        "account_label": account.label if account else "",
        "upi_id": account.upi_id if account else "",
        "qr_url": request.build_absolute_uri(account.qr_image.url) if account and account.qr_image else "",
        "instructions": "Scan the QR or pay to the UPI ID above. Your payment is recorded only after the organisation's payment provider confirms it.",
    })
