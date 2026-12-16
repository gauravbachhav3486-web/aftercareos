from django.db import models


class Dealer(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="dealers")
    user = models.OneToOneField("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="dealer_profile")
    name = models.CharField(max_length=150)
    contact = models.CharField(max_length=120, blank=True)
    territory = models.CharField(max_length=120, blank=True)
    verification_status = models.CharField(max_length=20, default="pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]


class ServiceCentre(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="service_centres")
    name = models.CharField(max_length=150)
    address = models.TextField(blank=True)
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
