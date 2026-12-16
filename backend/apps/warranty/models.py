from django.db import models


class WarrantyPolicy(models.Model):
    START_BASIS = [("invoice_date", "Invoice date"), ("registration_date", "Registration date"), ("mfg_date", "Manufacturing date")]
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="warranty_policies")
    name = models.CharField(max_length=150)
    duration_months = models.PositiveIntegerField(default=12)
    start_basis = models.CharField(max_length=30, choices=START_BASIS, default="invoice_date")
    scope = models.CharField(max_length=120, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]


class WarrantyRule(models.Model):
    policy = models.ForeignKey(WarrantyPolicy, on_delete=models.CASCADE, related_name="rules")
    component = models.CharField(max_length=120)
    duration_months = models.PositiveIntegerField()


class Registration(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="registrations")
    product_unit = models.ForeignKey("catalog.ProductUnit", on_delete=models.CASCADE, related_name="registrations")
    customer = models.ForeignKey("service.Customer", null=True, blank=True, on_delete=models.SET_NULL, related_name="registrations")
    dealer = models.ForeignKey("network.Dealer", null=True, blank=True, on_delete=models.SET_NULL, related_name="registrations")
    policy = models.ForeignKey(WarrantyPolicy, null=True, blank=True, on_delete=models.SET_NULL, related_name="registrations")
    invoice_date = models.DateField(null=True, blank=True)
    purchase_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
