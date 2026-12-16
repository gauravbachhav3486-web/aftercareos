from django.conf import settings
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
        qs = ServiceRequest.objects.select_related("product_unit", "customer").prefetch_related("events", "attachments", "assignments__technician", "assignments__service_centre")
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

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        u = self.request.user
        if u.role == User.ROLE_CUSTOMER:
            cust = Customer.objects.filter(organization_id=u.organization_id, email__iexact=u.email).first()
            if not cust:
                cust = Customer.objects.create(organization=u.organization, user=u, name=u.first_name or u.email,
                                               email=u.email, phone=u.phone)
            req = serializer.save(organization=u.organization, ref_no=next_ref(), customer=cust)
        else:
            req = serializer.save(organization=u.organization, ref_no=next_ref())
        RequestEvent.objects.create(request=req, to_status="submitted", actor=u, note="Request created")
        log_action(req.organization, u, "service_request.created", "service_request", req.id, ref=req.ref_no)
        notify(req.organization, req.customer.email, "service_request_created",
               f"New service request {req.ref_no} for {req.product_unit.serial_no}.", user=req.customer.user)

    @action(detail=True, methods=["post"])
    def transition(self, request, pk=None):
        req = self.get_object()
        u = request.user
        to_status = request.data.get("to_status")
        if u.role == User.ROLE_CUSTOMER:
            if to_status != "cancelled" or req.status not in ("submitted", "under_review"):
                return Response({"error": "Customers can only cancel a new request."}, status=403)
        elif u.role == User.ROLE_DEALER:
            return Response({"error": "Dealers cannot change request status."}, status=403)
        elif u.role == User.ROLE_TECHNICIAN:
            if not req.assignments.filter(technician__user=u).exists():
                return Response({"error": "Not your request."}, status=403)
            if to_status not in ("in_progress", "waiting_parts", "waiting_customer", "resolved"):
                return Response({"error": "Technicians can only update work status."}, status=403)
        allowed = ServiceRequest.DEFAULT_TRANSITIONS.get(req.status, [])
        if to_status not in allowed:
            return Response({"error": f"Cannot move from {req.status} to {to_status}."}, status=400)
        old = req.status
        req.status = to_status
        if to_status in ("closed", "rejected", "cancelled"):
            req.closed_at = timezone.now()
        req.save()
        RequestEvent.objects.create(request=req, from_status=old, to_status=to_status, actor=u, note=request.data.get("note", ""))
        log_action(req.organization, u, "service_request.transition", "service_request", req.id, **{"from": old, "to": to_status})
        notify(req.organization, req.customer.email, "service_request_status",
               f"Request {req.ref_no} is now {to_status.replace('_', ' ')}.", user=req.customer.user)
        return Response(ServiceRequestSerializer(req).data)


class AttachmentViewSet(viewsets.ModelViewSet):
    serializer_class = AttachmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Attachment.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        f = self.request.FILES.get("file")
        if not f:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"file": "A file is required."})
        if f.size > settings.MAX_UPLOAD_SIZE:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"file": f"File too large. Max {settings.MAX_UPLOAD_SIZE // (1024 * 1024)} MB."})
        if getattr(f, "content_type", "") not in settings.ALLOWED_UPLOAD_TYPES:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"file": "Unsupported file type. Allowed: JPEG, PNG, WebP, PDF."})
        serializer.save(organization=self.request.user.organization, uploaded_by=self.request.user,
                        mime_type=getattr(f, "content_type", "application/octet-stream"), size=getattr(f, "size", 0))
