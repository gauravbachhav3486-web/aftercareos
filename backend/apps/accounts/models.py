from django.contrib.auth.models import AbstractUser
from django.db import models


class Organization(models.Model):
    INDUSTRIES = [
        ("solar", "Solar equipment"),
        ("water_purifier", "Water purifier"),
        ("industrial_pump", "Industrial pump"),
        ("agri_machinery", "Agricultural machinery"),
        ("commercial_equipment", "Commercial equipment"),
        ("electronics", "Electronics & appliances"),
        ("distributor", "Equipment distributor"),
    ]
    name = models.CharField(max_length=200)
    industry = models.CharField(max_length=40, choices=INDUSTRIES, default="water_purifier")
    gstin = models.CharField(max_length=20, blank=True)
    contact_email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    subscription_status = models.CharField(max_length=20, default="trialing")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class User(AbstractUser):
    ROLE_SUPER_ADMIN = "super_admin"
    ROLE_ORG_OWNER = "org_owner"
    ROLE_ORG_ADMIN = "org_admin"
    ROLE_SERVICE_MANAGER = "service_manager"
    ROLE_DEALER = "dealer"
    ROLE_TECHNICIAN = "technician"
    ROLE_CUSTOMER = "customer"
    ROLE_FINANCE_MANAGER = "finance_manager"
    ROLE_AUDITOR = "auditor"
    ROLES = [
        (ROLE_SUPER_ADMIN, "Super Admin"),
        (ROLE_ORG_OWNER, "Organization Owner"),
        (ROLE_ORG_ADMIN, "Organization Admin"),
        (ROLE_SERVICE_MANAGER, "Service Manager"),
        (ROLE_DEALER, "Dealer"),
        (ROLE_TECHNICIAN, "Technician / Service Partner"),
        (ROLE_CUSTOMER, "Customer"),
        (ROLE_FINANCE_MANAGER, "Finance Manager"),
        (ROLE_AUDITOR, "Auditor"),
    ]
    organization = models.ForeignKey(Organization, null=True, blank=True, on_delete=models.CASCADE, related_name="users")
    role = models.CharField(max_length=30, choices=ROLES, default=ROLE_CUSTOMER)
    phone = models.CharField(max_length=20, blank=True)

    @property
    def is_org_staff(self):
        return self.role in {self.ROLE_ORG_OWNER, self.ROLE_ORG_ADMIN, self.ROLE_SERVICE_MANAGER}


class Invitation(models.Model):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="invitations")
    email = models.EmailField()
    role = models.CharField(max_length=30, choices=User.ROLES)
    token = models.CharField(max_length=64, unique=True)
    invited_by = models.ForeignKey(User, null=True, on_delete=models.SET_NULL, related_name="sent_invitations")
    accepted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
