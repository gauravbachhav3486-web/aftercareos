from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import IsOrgAdmin, IsOrgStaff
from .models import Assignment, Dealer, RepairNote, ServiceCentre, Technician
from .serializers import (AssignmentSerializer, DealerSerializer, RepairNoteSerializer,
                          ServiceCentreSerializer, TechnicianSerializer)


class DealerViewSet(viewsets.ModelViewSet):
    serializer_class = DealerSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return Dealer.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class ServiceCentreViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceCentreSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return ServiceCentre.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class TechnicianViewSet(viewsets.ModelViewSet):
    serializer_class = TechnicianSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return Technician.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class AssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssignmentSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        return Assignment.objects.filter(request__organization_id=self.request.user.organization_id)


class RepairNoteViewSet(viewsets.ModelViewSet):
    serializer_class = RepairNoteSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        return RepairNote.objects.filter(request__organization_id=self.request.user.organization_id)
