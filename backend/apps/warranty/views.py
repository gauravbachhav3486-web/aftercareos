from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import IsOrgAdmin, IsOrgStaff
from .models import Registration, WarrantyPolicy
from .serializers import RegistrationSerializer, WarrantyPolicySerializer
from .services import compute_entitlement


class WarrantyPolicyViewSet(viewsets.ModelViewSet):
    serializer_class = WarrantyPolicySerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return WarrantyPolicy.objects.prefetch_related("rules").filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class RegistrationViewSet(viewsets.ModelViewSet):
    serializer_class = RegistrationSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        return Registration.objects.select_related("product_unit__model").filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)

    @action(detail=True, methods=["get"])
    def entitlement(self, request, pk=None):
        reg = self.get_object()
        return Response(compute_entitlement(reg))
