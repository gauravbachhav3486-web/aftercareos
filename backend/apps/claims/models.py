from django.db import models


class Claim(models.Model):
    DECISIONS = [("pending", "Pending"), ("approved", "Approved"), ("rejected", "Rejected")]
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="claims")
    ref_no = models.CharField(max_length=30, unique=True)
    request = models.ForeignKey("service.ServiceRequest", on_delete=models.CASCADE, related_name="claims")
    description = models.TextField(blank=True)
    decision = models.CharField(max_length=20, choices=DECISIONS, default="pending")
    decision_type = models.CharField(max_length=20, blank=True)
    reason = models.TextField(blank=True)
    decided_by = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL)
    decided_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class ClaimEvent(models.Model):
    claim = models.ForeignKey(Claim, on_delete=models.CASCADE, related_name="events")
    from_decision = models.CharField(max_length=20, blank=True)
    to_decision = models.CharField(max_length=20)
    actor = models.ForeignKey("accounts.User", null=True, on_delete=models.SET_NULL)
    note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
