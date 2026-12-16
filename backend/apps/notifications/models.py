from django.db import models


class Notification(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="notifications")
    user = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.CASCADE, related_name="notifications")
    email = models.EmailField(blank=True)
    channel = models.CharField(max_length=20, default="in_app")
    type = models.CharField(max_length=60)
    message = models.TextField()
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class NotificationPreference(models.Model):
    user = models.OneToOneField("accounts.User", on_delete=models.CASCADE, related_name="notification_preference")
    in_app = models.BooleanField(default=True)
    email = models.BooleanField(default=True)
    warranty_expiry = models.BooleanField(default=True)
    service_updates = models.BooleanField(default=True)
    claim_updates = models.BooleanField(default=True)
