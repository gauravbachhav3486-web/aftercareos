from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import IsOrgStaff
from apps.audit.models import log_action
from apps.warranty.models import Registration
from apps.warranty.services import compute_entitlement
from .models import Claim
from .serializers import ClaimSerializer


class ClaimViewSet(viewsets.ModelViewSet):
    serializer_class = ClaimSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        return Claim.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        last = Claim.objects.order_by("-id").first()
        n = (last.id if last else 0) + 1
        serializer.save(organization=self.request.user.organization, ref_no=f"CL-{timezone.now().year}-{n:06d}")

    @action(detail=True, methods=["get"])
    def eligibility(self, request, pk=None):
        claim = self.get_object()
        reg = Registration.objects.filter(product_unit=claim.request.product_unit).first()
        if not reg:
            return Response({"eligible": False, "reason": "No warranty registration found for this serial."})
        ent = compute_entitlement(reg)
        return Response({"eligible": ent["status"] == "active", "entitlement": ent})

    @action(detail=True, methods=["post"])
    def decide(self, request, pk=None):
        claim = self.get_object()
        decision = request.data.get("decision")
        if decision not in ("approved", "rejected"):
            return Response({"error": "decision must be approved or rejected"}, status=400)
        if decision == "rejected" and not request.data.get("reason"):
            return Response({"error": "Rejection reason is required."}, status=400)
        claim.decision = decision
        claim.decision_type = request.data.get("decision_type", "")
        claim.reason = request.data.get("reason", "")
        claim.decided_by = request.user
        claim.decided_at = timezone.now()
        claim.save()
        log_action(claim.organization, request.user, "claim.decided", "claim", claim.id, decision=decision)
        return Response(ClaimSerializer(claim).data)
