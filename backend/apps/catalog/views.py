from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import IsOrgAdmin, IsOrgStaff, TenantScopedMixin
from .models import ProductCategory, ProductModel, ProductUnit
from .serializers import ProductCategorySerializer, ProductModelSerializer, ProductUnitSerializer


class ProductCategoryViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    serializer_class = ProductCategorySerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return ProductCategory.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class ProductModelViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    serializer_class = ProductModelSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return ProductModel.objects.select_related("category").filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class ProductUnitViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    serializer_class = ProductUnitSerializer
    permission_classes = [IsAuthenticated, IsOrgStaff]

    def get_queryset(self):
        qs = ProductUnit.objects.select_related("model").filter(organization_id=self.request.user.organization_id)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(serial_no__icontains=search)
        return qs

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)
