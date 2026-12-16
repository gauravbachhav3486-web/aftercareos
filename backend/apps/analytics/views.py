from django.db.models import Avg, Count, F, Q
from django.db.models.functions import Extract
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import User
from apps.claims.models import Claim
from apps.service.models import ServiceRequest
from apps.warranty.models import Registration
from apps.warranty.services import compute_entitlement


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def overview(request):
    org_id = request.user.organization_id
    regs = Registration.objects.filter(organization_id=org_id).select_related("policy", "product_unit")
    active = expired = 0
    for r in regs:
        st = compute_entitlement(r)["status"]
        if st == "active":
            active += 1
        elif st == "expired":
            expired += 1
    reqs = ServiceRequest.objects.filter(organization_id=org_id)
    claims = Claim.objects.filter(organization_id=org_id)
    resolved = reqs.filter(status__in=["resolved", "closed"])
    avg_days = None
    if resolved.exists():
        from django.db.models import DurationField, ExpressionWrapper
        avg = resolved.annotate(dur=ExpressionWrapper(F("closed_at") - F("created_at"), output_field=DurationField())).aggregate(a=Avg("dur"))["a"]
        avg_days = round(avg.total_seconds() / 86400, 1) if avg else None
    return Response({
        "total_products": regs.count(),
        "active_warranties": active,
        "expired_warranties": expired,
        "pending_claims": claims.filter(decision="pending").count(),
        "approved_claims": claims.filter(decision="approved").count(),
        "rejected_claims": claims.filter(decision="rejected").count(),
        "open_requests": reqs.exclude(status__in=["closed", "rejected"]).count(),
        "completed_repairs": resolved.count(),
        "avg_resolution_days": avg_days,
        "requests_by_status": list(reqs.values("status").annotate(count=Count("id")).order_by("status")),
    })
