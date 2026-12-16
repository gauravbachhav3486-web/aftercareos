from django.conf import settings
from django.db import models


class AuditLog(models.Model):
    organization = models.ForeignKey("accounts.Organization", null=True, on_delete=models.CASCADE, related_name="audit_logs")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="audit_entries")
    action = models.CharField(max_length=80)
    entity_type = models.CharField(max_length=60)
    entity_id = models.CharField(max_length=60, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["organization", "created_at"])]


def log_action(organization, actor, action, entity_type, entity_id="", **metadata):
    return AuditLog.objects.create(
        organization=organization, actor=actor if getattr(actor, "is_authenticated", False) else None,
        action=action, entity_type=entity_type, entity_id=str(entity_id), metadata=metadata,
    )
