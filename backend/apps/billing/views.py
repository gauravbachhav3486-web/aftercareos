from datetime import date, timedelta

from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import User
from apps.accounts.permissions import IsOrgAdmin
from apps.audit.models import log_action
from .models import Invoice, Plan, Subscription
from .serializers import InvoiceSerializer, PlanSerializer, SubscriptionSerializer


class PlanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Plan.objects.all()
    serializer_class = PlanSerializer
    permission_classes = [IsAuthenticated]


class SubscriptionViewSet(viewsets.ModelViewSet):
    serializer_class = SubscriptionSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return Subscription.objects.filter(organization_id=self.request.user.organization_id)

    @action(detail=False, methods=["post"])
    def change_plan(self, request):
        try:
            plan = Plan.objects.get(pk=request.data.get("plan"))
        except Plan.DoesNotExist:
            return Response({"error": "Plan not found."}, status=400)
        cycle = request.data.get("billing_cycle", "monthly")
        if cycle not in ("monthly", "annual"):
            return Response({"error": "billing_cycle must be monthly or annual."}, status=400)
        sub, _ = Subscription.objects.update_or_create(
            organization=request.user.organization,
            defaults={"plan": plan, "billing_cycle": cycle, "status": "active",
                      "current_period_end": date.today() + timedelta(days=365 if cycle == "annual" else 30)},
        )
        amount = plan.price_annual if cycle == "annual" else plan.price_monthly
        Invoice.objects.create(organization=request.user.organization, subscription=sub, amount=amount,
                               status="unpaid", is_simulated=True)
        log_action(request.user.organization, request.user, "subscription.changed", "subscription", sub.id,
                   plan=plan.name, cycle=cycle)
        return Response(SubscriptionSerializer(sub).data)

    @action(detail=False, methods=["get"])
    def usage(self, request):
        org = request.user.organization
        sub = Subscription.objects.filter(organization=org).select_related("plan").first()
        if not sub:
            return Response({"plan": None, "users": 0, "user_limit": 0, "requests_this_month": 0, "request_limit": 0})
        from apps.service.models import ServiceRequest
        now = timezone.now()
        return Response({
            "plan": sub.plan.name,
            "users": User.objects.filter(organization=org).count(),
            "user_limit": sub.plan.user_limit,
            "requests_this_month": ServiceRequest.objects.filter(organization=org, created_at__year=now.year, created_at__month=now.month).count(),
            "request_limit": sub.plan.request_limit,
        })


class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return Invoice.objects.filter(organization_id=self.request.user.organization_id)

    @action(detail=True, methods=["post"])
    def simulate_payment(self, request, pk=None):
        inv = self.get_object()
        inv.status = "paid"
        inv.paid_at = timezone.now()
        inv.is_simulated = True
        inv.save()
        log_action(request.user.organization, request.user, "invoice.simulated_payment", "invoice", inv.id)
        return Response(InvoiceSerializer(inv).data)
