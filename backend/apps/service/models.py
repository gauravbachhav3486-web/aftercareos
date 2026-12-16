from django.db import models


class Customer(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="customers")
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]


class ServiceRequest(models.Model):
    STATUSES = [
        ("submitted", "Submitted"), ("under_review", "Under Review"), ("approved", "Approved"),
        ("assigned", "Assigned"), ("in_progress", "In Progress"), ("waiting_parts", "Waiting for Parts"),
        ("resolved", "Resolved"), ("closed", "Closed"), ("rejected", "Rejected"),
    ]
    DEFAULT_TRANSITIONS = {
        "submitted": ["under_review", "rejected"],
        "under_review": ["approved", "rejected"],
        "approved": ["assigned"],
        "assigned": ["in_progress"],
        "in_progress": ["waiting_parts", "resolved"],
        "waiting_parts": ["in_progress", "resolved"],
        "resolved": ["closed"],
        "closed": [],
        "rejected": [],
    }
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="service_requests")
    ref_no = models.CharField(max_length=30, unique=True)
    product_unit = models.ForeignKey("catalog.ProductUnit", on_delete=models.PROTECT, related_name="service_requests")
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name="service_requests")
    dealer = models.ForeignKey("network.Dealer", null=True, blank=True, on_delete=models.SET_NULL, related_name="service_requests")
    category = models.CharField(max_length=80)
    description = models.TextField()
    preferred_contact = models.CharField(max_length=120, blank=True)
    status = models.CharField(max_length=20, choices=STATUSES, default="submitted")
    created_at = models.DateTimeField(auto_now_add=True)
    closed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["organization", "status"])]


class RequestEvent(models.Model):
    request = models.ForeignKey(ServiceRequest, on_delete=models.CASCADE, related_name="events")
    from_status = models.CharField(max_length=20, blank=True)
    to_status = models.CharField(max_length=20)
    actor = models.ForeignKey("accounts.User", null=True, on_delete=models.SET_NULL)
    note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]


class Attachment(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="attachments")
    request = models.ForeignKey(ServiceRequest, null=True, blank=True, on_delete=models.CASCADE, related_name="attachments")
    file = models.FileField(upload_to="attachments/%Y/%m/")
    mime_type = models.CharField(max_length=80)
    size = models.PositiveIntegerField()
    uploaded_by = models.ForeignKey("accounts.User", null=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)
