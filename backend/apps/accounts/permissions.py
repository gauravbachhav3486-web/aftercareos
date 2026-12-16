from rest_framework.permissions import BasePermission

from .models import User

STAFF_ROLES = {User.ROLE_ORG_OWNER, User.ROLE_ORG_ADMIN, User.ROLE_SERVICE_MANAGER}
ADMIN_ROLES = {User.ROLE_ORG_OWNER, User.ROLE_ORG_ADMIN}


class IsSuperAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user.is_authenticated and request.user.role == User.ROLE_SUPER_ADMIN)


class IsOrgMember(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u.is_authenticated and u.organization_id is not None)


class IsOrgAdmin(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u.is_authenticated and u.role in ADMIN_ROLES)


class IsOrgStaff(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u.is_authenticated and u.role in STAFF_ROLES)


class IsDealer(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u.is_authenticated and u.role == User.ROLE_DEALER)


class IsTechnician(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u.is_authenticated and u.role == User.ROLE_TECHNICIAN)


class IsCustomer(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u.is_authenticated and u.role == User.ROLE_CUSTOMER)


class TenantScopedMixin:
    """Every queryset is filtered by the authenticated user's organization."""

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == User.ROLE_SUPER_ADMIN:
            return qs
        return qs.filter(organization_id=user.organization_id)
