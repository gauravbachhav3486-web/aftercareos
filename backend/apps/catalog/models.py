from django.db import models


class ProductCategory(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="categories")
    name = models.CharField(max_length=120)

    class Meta:
        unique_together = ("organization", "name")
        ordering = ["name"]

    def __str__(self):
        return self.name


class ProductModel(models.Model):
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="product_models")
    category = models.ForeignKey(ProductCategory, null=True, blank=True, on_delete=models.SET_NULL, related_name="models")
    name = models.CharField(max_length=150)
    sku = models.CharField(max_length=60, blank=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class ProductUnit(models.Model):
    STATUS = [("manufactured", "Manufactured"), ("sold", "Sold"), ("registered", "Registered"), ("retired", "Retired")]
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="product_units")
    model = models.ForeignKey(ProductModel, on_delete=models.PROTECT, related_name="units")
    serial_no = models.CharField(max_length=80)
    mfg_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS, default="manufactured")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["organization", "serial_no"], name="uniq_org_serial")]

    def __str__(self):
        return self.serial_no
