from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import User
from apps.accounts.permissions import IsOrgAdmin, IsOrgStaff
from apps.audit.models import log_action
from apps.notifications.services import notify
from .models import Assignment, Dealer, Repair, RepairNote, ServiceCentre, Technician
from .serializers import (AssignmentSerializer, DealerSerializer, RepairNoteSerializer,
                          RepairSerializer, ServiceCentreSerializer, TechnicianSerializer)


class DealerViewSet(viewsets.ModelViewSet):
    serializer_class = DealerSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        u = self.request.user
        qs = Dealer.objects.filter(organization_id=u.organization_id)
        if u.role == User.ROLE_DEALER:
            qs = qs.filter(user=u)
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsOrgAdmin()]
        return [IsAuthenticated(), IsOrgStaff()]

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class ServiceCentreViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceCentreSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        return ServiceCentre.objects.filter(organization_id=self.request.user.organization_id)

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsOrgAdmin()]
        return [IsAuthenticated(), IsOrgStaff()]

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class TechnicianViewSet(viewsets.ModelViewSet):
    serializer_class = TechnicianSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        u = self.request.user
        qs = Technician.objects.select_related("service_centre").filter(organization_id=u.organization_id)
        if u.role == User.ROLE_TECHNICIAN:
            qs = qs.filter(user=u)
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsOrgAdmin()]
        return [IsAuthenticated(), IsOrgStaff()]

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class AssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssignmentSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        return Assignment.objects.select_related("technician", "service_centre", "request").filter(
            request__organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        a = serializer.save(assigned_by=self.request.user)
        req = a.request
        if req.status in ("approved", "under_review", "submitted"):
            old = req.status
            req.status = "assigned"
            req.save(update_fields=["status"])
            from apps.service.models import RequestEvent
            RequestEvent.objects.create(request=req, from_status=old, to_status="assigned", actor=self.request.user,
                                        note=f"Assigned to {a.technician.name if a.technician else 'service centre'}")
        if a.technician and a.technician.user:
            notify(req.organization, a.technician.user.email, "request_assigned",
                   f"Request {req.ref_no} assigned to you.", user=a.technician.user)
        log_action(req.organization, self.request.user, "assignment.created", "service_request", req.id, ref=req.ref_no)


class RepairNoteViewSet(viewsets.ModelViewSet):
    serializer_class = RepairNoteSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        return RepairNote.objects.filter(request__organization_id=self.request.user.organization_id)


class RepairViewSet(viewsets.ModelViewSet):
    serializer_class = RepairSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        qs = Repair.objects.select_related("request__product_unit", "request__customer", "technician").filter(
            organization_id=u.organization_id)
        if u.role == User.ROLE_TECHNICIAN:
            qs = qs.filter(technician__user=u)
        elif u.role == User.ROLE_CUSTOMER:
            qs = qs.filter(request__customer__email__iexact=u.email)
        elif u.role == User.ROLE_DEALER:
            qs = qs.filter(request__dealer__user=u)
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsOrgStaff()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        last = Repair.objects.order_by("-id").first()
        n = (last.id if last else 0) + 1
        repair = serializer.save(organization=self.request.user.organization, ref_no=f"RP-{timezone.now().year}-{n:06d}")
        log_action(repair.organization, self.request.user, "repair.created", "repair", repair.id, ref=repair.ref_no)

    @action(detail=True, methods=["post"])
    def update_status(self, request, pk=None):
        repair = self.get_object()
        u = request.user
        if u.role == User.ROLE_CUSTOMER:
            return Response({"error": "Customers cannot update repair status."}, status=403)
        if u.role == User.ROLE_TECHNICIAN and repair.technician and repair.technician.user_id != u.id:
            return Response({"error": "Not your repair."}, status=403)
        new_status = request.data.get("status")
        if new_status not in dict(Repair.STATUSES):
            return Response({"error": "Invalid status."}, status=400)
        repair.status = new_status
        if request.data.get("diagnosis") is not None:
            repair.diagnosis = request.data.get("diagnosis", "")
        if request.data.get("repair_notes") is not None:
            repair.repair_notes = request.data.get("repair_notes", "")
        if request.data.get("replacement_details") is not None:
            repair.replacement_details = request.data.get("replacement_details", "")
        if new_status == "in_progress" and not repair.started_at:
            repair.started_at = timezone.now()
        if new_status == "completed":
            repair.completed_at = timezone.now()
            req = repair.request
            if req.status not in ("closed", "rejected"):
                old = req.status
                req.status = "resolved"
                req.save(update_fields=["status"])
                from apps.service.models import RequestEvent
                RequestEvent.objects.create(request=req, from_status=old, to_status="resolved", actor=u,
                                            note="Repair completed")
            notify(repair.organization, req.customer.email, "repair_completed",
                   f"Repair {repair.ref_no} for request {req.ref_no} is complete.", user=req.customer.user)
        repair.save()
        log_action(repair.organization, u, "repair.status", "repair", repair.id, status=new_status)
        return Response(RepairSerializer(repair).data)

    @action(detail=True, methods=["post"])
    def confirm(self, request, pk=None):
        repair = self.get_object()
        u = request.user
        if u.role == User.ROLE_CUSTOMER and repair.request.customer.email.lower() != u.email.lower():
            return Response({"error": "Not your repair."}, status=403)
        repair.customer_confirmed_at = timezone.now()
        repair.save(update_fields=["customer_confirmed_at"])
        return Response(RepairSerializer(repair).data)
