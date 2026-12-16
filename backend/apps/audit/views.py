from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.models import User
from apps.accounts.permissions import IsOrgAdmin
from .models import AuditLog
from .serializers import AuditLogSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        qs = AuditLog.objects.select_related("actor").all()
        if self.request.user.role == User.ROLE_SUPER_ADMIN:
            return qs
        return qs.filter(organization_id=self.request.user.organization_id)
