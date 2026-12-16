from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import User
from apps.accounts.permissions import IsOrgStaff
from apps.audit.models import log_action
from apps.notifications.services import notify
from apps.warranty.models import Registration
from apps.warranty.services import compute_entitlement
from .models import Claim, ClaimEvent
from .serializers import ClaimSerializer


class ClaimViewSet(viewsets.ModelViewSet):
    serializer_class = ClaimSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        qs = Claim.objects.select_related("request__product_unit", "request__customer", "decided_by").prefetch_related("events")
        if u.role == User.ROLE_SUPER_ADMIN:
            return qs
        qs = qs.filter(organization_id=u.organization_id)
        if u.role == User.ROLE_DEALER:
            qs = qs.filter(request__dealer__user=u)
        elif u.role == User.ROLE_CUSTOMER:
            qs = qs.filter(request__customer__email__iexact=u.email)
        elif u.role == User.ROLE_TECHNICIAN:
            qs = qs.filter(request__assignments__technician__user=u).distinct()
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy", "decide"):
            return [IsAuthenticated(), IsOrgStaff()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        last = Claim.objects.order_by("-id").first()
        n = (last.id if last else 0) + 1
        claim = serializer.save(organization=self.request.user.organization, ref_no=f"CL-{timezone.now().year}-{n:06d}")
        ClaimEvent.objects.create(claim=claim, to_decision="pending", actor=self.request.user, note="Claim submitted")
        log_action(claim.organization, self.request.user, "claim.created", "claim", claim.id, ref=claim.ref_no)
        notify(claim.organization, claim.request.customer.email, "claim_submitted",
               f"Claim {claim.ref_no} submitted for request {claim.request.ref_no}.", user=claim.request.customer.user)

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
        old = claim.decision
        claim.decision = decision
        claim.decision_type = request.data.get("decision_type", "")
        claim.reason = request.data.get("reason", "")
        claim.decided_by = request.user
        claim.decided_at = timezone.now()
        claim.save()
        ClaimEvent.objects.create(claim=claim, from_decision=old, to_decision=decision, actor=request.user,
                                  note=claim.reason)
        log_action(claim.organization, request.user, "claim.decided", "claim", claim.id, decision=decision)
        notify(claim.organization, claim.request.customer.email, f"claim_{decision}",
               f"Claim {claim.ref_no} was {decision}.", user=claim.request.customer.user)
        return Response(ClaimSerializer(claim).data)
