import csv
from datetime import timedelta

from django.db.models import Avg, Count, DurationField, ExpressionWrapper, F, Q, Sum
from django.http import HttpResponse
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import Organization, User
from apps.audit.models import AuditLog
from apps.catalog.models import ProductUnit
from apps.claims.models import Claim
from apps.network.models import Dealer, Repair, Technician
from apps.service.models import Customer, ServiceRequest
from apps.warranty.models import Registration
from apps.warranty.services import compute_entitlement


def _date_range(request):
    qs = request.query_params
    start = qs.get("start")
    end = qs.get("end")
    return start, end


def _filter(qs, field, start, end):
    if start:
        qs = qs.filter(**{f"{field}__date__gte": start})
    if end:
        qs = qs.filter(**{f"{field}__date__lte": end})
    return qs


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def overview(request):
    u = request.user
    if u.role == User.ROLE_SUPER_ADMIN:
        return platform_overview(request)
    if u.role not in (User.ROLE_ORG_OWNER, User.ROLE_ORG_ADMIN, User.ROLE_SERVICE_MANAGER):
        return Response({"error": "Analytics is available to organization staff only."}, status=403)
    org_id = u.organization_id
    start, end = _date_range(request)
    regs = _filter(Registration.objects.filter(organization_id=org_id).select_related("policy", "product_unit"), "created_at", start, end)
    active = expired = 0
    for r in regs:
        st = compute_entitlement(r)["status"]
        if st == "active":
            active += 1
        elif st == "expired":
            expired += 1
    reqs = _filter(ServiceRequest.objects.filter(organization_id=org_id), "created_at", start, end)
    claims = _filter(Claim.objects.filter(organization_id=org_id), "created_at", start, end)
    repairs = _filter(Repair.objects.filter(organization_id=org_id), "created_at", start, end)
    resolved = reqs.filter(status__in=["resolved", "closed"])
    avg_days = None
    if resolved.exists():
        avg = resolved.annotate(dur=ExpressionWrapper(F("closed_at") - F("created_at"), output_field=DurationField())).aggregate(a=Avg("dur"))["a"]
        avg_days = max(0.0, round(avg.total_seconds() / 86400, 1)) if avg else None

    # 6-month trend
    today = timezone.now().date()
    months = []
    for i in range(5, -1, -1):
        y = today.year
        m = today.month - i
        while m <= 0:
            m += 12
            y -= 1
        label = f"{y}-{m:02d}"
        months.append({
            "month": label,
            "requests": ServiceRequest.objects.filter(organization_id=org_id, created_at__year=y, created_at__month=m).count(),
            "repairs": Repair.objects.filter(organization_id=org_id, status="completed", completed_at__year=y, completed_at__month=m).count(),
        })

    top_products = list(
        Registration.objects.filter(organization_id=org_id).values("product_unit__model__name")
        .annotate(count=Count("id")).order_by("-count")[:5]
    )
    top_products = [{"name": t["product_unit__model__name"], "count": t["count"]} for t in top_products]

    tech_workload = list(
        Technician.objects.filter(organization_id=org_id).annotate(
            assigned=Count("assignments", distinct=True),
            completed=Count("repairs", filter=Q(repairs__status="completed"), distinct=True),
        ).values("id", "name", "assigned", "completed").order_by("-assigned")[:10]
    )
    dealer_perf = list(
        Dealer.objects.filter(organization_id=org_id).annotate(
            reg_count=Count("registrations", distinct=True),
            req_count=Count("service_requests", distinct=True),
        ).values("id", "name", "territory", "reg_count", "req_count").order_by("-req_count")[:10]
    )
    recent = list(
        AuditLog.objects.filter(organization_id=org_id).select_related("actor").values(
            "id", "action", "entity_type", "entity_id", "created_at", "actor__email")[:8]
    )
    return Response({
        "total_products": regs.count(),
        "total_units": ProductUnit.objects.filter(organization_id=org_id).count(),
        "customers": Customer.objects.filter(organization_id=org_id).count(),
        "dealers": Dealer.objects.filter(organization_id=org_id).count(),
        "technicians": Technician.objects.filter(organization_id=org_id).count(),
        "active_warranties": active,
        "expired_warranties": expired,
        "pending_claims": claims.filter(decision="pending").count(),
        "approved_claims": claims.filter(decision="approved").count(),
        "rejected_claims": claims.filter(decision="rejected").count(),
        "open_requests": reqs.exclude(status__in=["closed", "rejected", "cancelled"]).count(),
        "total_requests": reqs.count(),
        "completed_repairs": repairs.filter(status="completed").count(),
        "avg_resolution_days": avg_days,
        "requests_by_status": list(reqs.values("status").annotate(count=Count("id")).order_by("status")),
        "monthly_trend": months,
        "top_products": top_products,
        "technician_workload": tech_workload,
        "dealer_performance": dealer_perf,
        "recent_activity": recent,
    })


def platform_overview(request):
    orgs = Organization.objects.all()
    return Response({
        "total_organizations": orgs.count(),
        "active_organizations": orgs.filter(subscription_status__in=["active", "trialing"]).count(),
        "suspended_organizations": orgs.filter(subscription_status="suspended").count(),
        "total_users": User.objects.exclude(role=User.ROLE_SUPER_ADMIN).count(),
        "total_requests": ServiceRequest.objects.count(),
        "total_claims": Claim.objects.count(),
        "total_products": Registration.objects.count(),
        "organizations": list(orgs.values("id", "name", "industry", "subscription_status", "created_at")),
        "recent_activity": list(AuditLog.objects.select_related("actor").values(
            "id", "action", "entity_type", "entity_id", "created_at", "actor__email")[:10]),
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_csv(request):
    u = request.user
    if u.role == User.ROLE_SUPER_ADMIN:
        return Response({"error": "Export is organization-scoped."}, status=403)
    kind = request.query_params.get("type", "requests")
    start, end = _date_range(request)
    resp = HttpResponse(content_type="text/csv")
    resp["Content-Disposition"] = f'attachment; filename="aftercareos-{kind}.csv"'
    w = csv.writer(resp)
    if kind == "requests":
        w.writerow(["ref_no", "serial_no", "customer", "category", "status", "created_at", "closed_at"])
        qs = _filter(ServiceRequest.objects.filter(organization_id=u.organization_id).select_related("product_unit", "customer"), "created_at", start, end)
        for r in qs:
            w.writerow([r.ref_no, r.product_unit.serial_no, r.customer.name, r.category, r.status, r.created_at, r.closed_at or ""])
    elif kind == "claims":
        w.writerow(["ref_no", "request", "decision", "reason", "decided_at", "created_at"])
        qs = _filter(Claim.objects.filter(organization_id=u.organization_id), "created_at", start, end)
        for c in qs:
            w.writerow([c.ref_no, c.request.ref_no, c.decision, c.reason, c.decided_at or "", c.created_at])
    elif kind == "warranties":
        w.writerow(["serial_no", "model", "customer", "status", "expires_on"])
        qs = _filter(Registration.objects.filter(organization_id=u.organization_id).select_related("product_unit__model", "customer", "policy"), "created_at", start, end)
        for r in qs:
            ent = compute_entitlement(r)
            w.writerow([r.product_unit.serial_no, r.product_unit.model.name, r.customer.name if r.customer else "", ent["status"], ent.get("expires_on") or ""])
    elif kind == "repairs":
        w.writerow(["ref_no", "request", "technician", "status", "completed_at"])
        qs = _filter(Repair.objects.filter(organization_id=u.organization_id).select_related("request", "technician"), "created_at", start, end)
        for r in qs:
            w.writerow([r.ref_no, r.request.ref_no, r.technician.name if r.technician else "", r.status, r.completed_at or ""])
    else:
        return Response({"error": "Unknown export type."}, status=400)
    return resp
