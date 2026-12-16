from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Organization, User
from apps.catalog.models import ProductModel, ProductUnit
from apps.warranty.models import Registration, WarrantyPolicy
from apps.warranty.services import compute_entitlement
from datetime import date, timedelta


class TenantIsolationTests(TestCase):
    def setUp(self):
        self.org_a = Organization.objects.create(name="Org A")
        self.org_b = Organization.objects.create(name="Org B")
        self.user_a = User.objects.create_user(username="a@x.com", email="a@x.com", password="Passw0rd!23", role=User.ROLE_ORG_OWNER, organization=self.org_a)
        self.user_b = User.objects.create_user(username="b@x.com", email="b@x.com", password="Passw0rd!23", role=User.ROLE_ORG_OWNER, organization=self.org_b)
        self.client = APIClient()

    def test_cross_tenant_product_access_blocked(self):
        model = ProductModel.objects.create(organization=self.org_a, name="Model A")
        unit = ProductUnit.objects.create(organization=self.org_a, model=model, serial_no="SN-001")
        self.client.force_authenticate(self.user_b)
        r = self.client.get(f"/api/product-units/{unit.id}/")
        self.assertEqual(r.status_code, 404)

    def test_duplicate_serial_rejected(self):
        model = ProductModel.objects.create(organization=self.org_a, name="Model A")
        ProductUnit.objects.create(organization=self.org_a, model=model, serial_no="SN-001")
        self.client.force_authenticate(self.user_a)
        r = self.client.post("/api/product-units/", {"model": model.id, "serial_no": "SN-001"}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_warranty_boundary(self):
        model = ProductModel.objects.create(organization=self.org_a, name="Model A")
        unit = ProductUnit.objects.create(organization=self.org_a, model=model, serial_no="SN-002")
        policy = WarrantyPolicy.objects.create(organization=self.org_a, name="12m", duration_months=12, start_basis="invoice_date")
        reg = Registration.objects.create(organization=self.org_a, product_unit=unit, policy=policy, invoice_date=date(2025, 1, 1))
        self.assertEqual(compute_entitlement(reg, date(2025, 12, 31))["status"], "active")
        self.assertEqual(compute_entitlement(reg, date(2026, 1, 2))["status"], "expired")
