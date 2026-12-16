from django.db import models


class Plan(models.Model):
    name = models.CharField(max_length=40, unique=True)
    price_monthly = models.DecimalField(max_digits=8, decimal_places=2)
    price_annual = models.DecimalField(max_digits=8, decimal_places=2)
    user_limit = models.PositiveIntegerField()
    request_limit = models.PositiveIntegerField()
    features = models.JSONField(default=list)

    class Meta:
        ordering = ["price_monthly"]


class Subscription(models.Model):
    organization = models.OneToOneField("accounts.Organization", on_delete=models.CASCADE, related_name="subscription")
    plan = models.ForeignKey(Plan, on_delete=models.PROTECT)
    billing_cycle = models.CharField(max_length=10, default="monthly")
    status = models.CharField(max_length=20, default="trialing")
    current_period_end = models.DateField(null=True, blank=True)


class Invoice(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="invoices")
    subscription = models.ForeignKey(Subscription, on_delete=models.CASCADE, related_name="invoices")
    amount = models.DecimalField(max_digits=8, decimal_places=2)
    status = models.CharField(max_length=20, default="unpaid")
    is_simulated = models.BooleanField(default=True)
    issued_at = models.DateTimeField(auto_now_add=True)
    paid_at = models.DateTimeField(null=True, blank=True)
