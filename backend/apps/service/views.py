from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import User
from apps.accounts.permissions import IsOrgStaff
from apps.audit.models import log_action
from apps.notifications.services import notify
from .models import Attachment, Customer, RequestEvent, ServiceRequest
from .serializers import AttachmentSerializer, CustomerSerializer, ServiceRequestSerializer


def next_ref():
    last = ServiceRequest.objects.order_by("-id").first()
    n = (last.id if last else 0) + 1
    return f"SR-{timezone.now().year}-{n:06d}"


class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        return Customer.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class ServiceRequestViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        qs = ServiceRequest.objects.select_related("product_unit", "customer").prefetch_related("events")
        if u.role == User.ROLE_SUPER_ADMIN:
            return qs
        qs = qs.filter(organization_id=u.organization_id)
        if u.role == User.ROLE_CUSTOMER:
            qs = qs.filter(customer__email__iexact=u.email)
        elif u.role == User.ROLE_DEALER:
            qs = qs.filter(dealer__user=u)
        elif u.role == User.ROLE_TECHNICIAN:
            qs = qs.filter(assignments__technician__user=u).distinct()
        return qs

    def perform_create(self, serializer):
        req = serializer.save(organization=self.request.user.organization, ref_no=next_ref())
        RequestEvent.objects.create(request=req, to_status="submitted", actor=self.request.user, note="Request created")
        log_action(req.organization, self.request.user, "service_request.created", "service_request", req.id, ref=req.ref_no)

    @action(detail=True, methods=["post"])
    def transition(self, request, pk=None):
        req = self.get_object()
        to_status = request.data.get("to_status")
        allowed = ServiceRequest.DEFAULT_TRANSITIONS.get(req.status, [])
        if to_status not in allowed:
            return Response({"error": f"Cannot move from {req.status} to {to_status}."}, status=400)
        old = req.status
        req.status = to_status
        if to_status in ("closed", "rejected"):
            req.closed_at = timezone.now()
        req.save()
        RequestEvent.objects.create(request=req, from_status=old, to_status=to_status, actor=request.user, note=request.data.get("note", ""))
        log_action(req.organization, request.user, "service_request.transition", "service_request", req.id, **{"from": old, "to": to_status})
        notify(req.organization, req.customer.email, "service_request_status", f"Request {req.ref_no} is now {to_status}")
        return Response(ServiceRequestSerializer(req).data)


class AttachmentViewSet(viewsets.ModelViewSet):
    serializer_class = AttachmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Attachment.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        f = self.request.FILES.get("file")
        serializer.save(organization=self.request.user.organization, uploaded_by=self.request.user,
                        mime_type=getattr(f, "content_type", "application/octet-stream"), size=getattr(f, "size", 0))
