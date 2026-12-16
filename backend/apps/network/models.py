from django.db import models


class Dealer(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="dealers")
    user = models.OneToOneField("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="dealer_profile")
    name = models.CharField(max_length=150)
    contact = models.CharField(max_length=120, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    territory = models.CharField(max_length=120, blank=True)
    verification_status = models.CharField(max_length=20, default="pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]


class ServiceCentre(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="service_centres")
    name = models.CharField(max_length=150)
    address = models.TextField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    service_regions = models.CharField(max_length=200, blank=True)
    capacity_per_day = models.PositiveIntegerField(default=5)
    verification_status = models.CharField(max_length=20, default="pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]


class Technician(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="technicians")
    user = models.OneToOneField("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="technician_profile")
    service_centre = models.ForeignKey(ServiceCentre, null=True, blank=True, on_delete=models.SET_NULL, related_name="technicians")
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20, blank=True)
    skills = models.CharField(max_length=200, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]


class Assignment(models.Model):
    request = models.ForeignKey("service.ServiceRequest", on_delete=models.CASCADE, related_name="assignments")
    service_centre = models.ForeignKey(ServiceCentre, null=True, blank=True, on_delete=models.SET_NULL)
    technician = models.ForeignKey(Technician, null=True, blank=True, on_delete=models.SET_NULL, related_name="assignments")
    assigned_by = models.ForeignKey("accounts.User", null=True, on_delete=models.SET_NULL)
    assigned_at = models.DateTimeField(auto_now_add=True)


class RepairNote(models.Model):
    request = models.ForeignKey("service.ServiceRequest", on_delete=models.CASCADE, related_name="repair_notes")
    technician = models.ForeignKey(Technician, null=True, on_delete=models.SET_NULL)
    note = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


class Repair(models.Model):
    STATUSES = [
        ("scheduled", "Scheduled"), ("diagnosing", "Diagnosing"), ("in_progress", "In Progress"),
        ("waiting_parts", "Waiting for Parts"), ("completed", "Completed"), ("cancelled", "Cancelled"),
    ]
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="repairs")
    ref_no = models.CharField(max_length=30, unique=True)
    request = models.OneToOneField("service.ServiceRequest", on_delete=models.CASCADE, related_name="repair")
    technician = models.ForeignKey(Technician, null=True, blank=True, on_delete=models.SET_NULL, related_name="repairs")
    diagnosis = models.TextField(blank=True)
    repair_notes = models.TextField(blank=True)
    replacement_details = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUSES, default="scheduled")
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    customer_confirmed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]


class RepairPart(models.Model):
    repair = models.ForeignKey(Repair, on_delete=models.CASCADE, related_name="parts")
    name = models.CharField(max_length=150)
    quantity = models.PositiveIntegerField(default=1)
    cost = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
