from datetime import date

from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Organization, User
from apps.catalog.models import ProductModel, ProductUnit
from apps.claims.models import Claim
from apps.network.models import Assignment, Dealer, Repair, ServiceCentre, Technician
from apps.service.models import Customer, ServiceRequest
from apps.warranty.models import Registration, WarrantyPolicy
from apps.warranty.services import compute_entitlement


class BaseSetup(TestCase):
    def setUp(self):
        self.org_a = Organization.objects.create(name="Org A")
        self.org_b = Organization.objects.create(name="Org B")
        self.owner_a = User.objects.create_user(username="a@x.com", email="a@x.com", password="Passw0rd!23", role=User.ROLE_ORG_OWNER, organization=self.org_a)
        self.owner_b = User.objects.create_user(username="b@x.com", email="b@x.com", password="Passw0rd!23", role=User.ROLE_ORG_OWNER, organization=self.org_b)
        self.manager = User.objects.create_user(username="m@x.com", email="m@x.com", password="Passw0rd!23", role=User.ROLE_SERVICE_MANAGER, organization=self.org_a)
        self.customer_user = User.objects.create_user(username="c@x.com", email="c@x.com", password="Passw0rd!23", role=User.ROLE_CUSTOMER, organization=self.org_a)
        self.tech_user = User.objects.create_user(username="t@x.com", email="t@x.com", password="Passw0rd!23", role=User.ROLE_TECHNICIAN, organization=self.org_a)
        self.dealer_user = User.objects.create_user(username="d@x.com", email="d@x.com", password="Passw0rd!23", role=User.ROLE_DEALER, organization=self.org_a)
        self.super_admin = User.objects.create_superuser(username="s@x.com", email="s@x.com", password="Passw0rd!23", role=User.ROLE_SUPER_ADMIN)
        self.model = ProductModel.objects.create(organization=self.org_a, name="Model A")
        self.unit = ProductUnit.objects.create(organization=self.org_a, model=self.model, serial_no="SN-001")
        self.policy = WarrantyPolicy.objects.create(organization=self.org_a, name="12m", duration_months=12, start_basis="invoice_date")
        self.customer = Customer.objects.create(organization=self.org_a, name="Cust", phone="9000000001", email="c@x.com", user=self.customer_user)
        self.reg = Registration.objects.create(organization=self.org_a, product_unit=self.unit, customer=self.customer, policy=self.policy, invoice_date=date.today())
        self.dealer = Dealer.objects.create(organization=self.org_a, user=self.dealer_user, name="Dealer A")
        self.centre = ServiceCentre.objects.create(organization=self.org_a, name="Centre A")
        self.tech = Technician.objects.create(organization=self.org_a, user=self.tech_user, name="Tech A", service_centre=self.centre)
        self.req = ServiceRequest.objects.create(organization=self.org_a, ref_no="SR-2026-000001", product_unit=self.unit, customer=self.customer, dealer=self.dealer, category="Leakage", description="Leak")
        self.client = APIClient()


class TenantIsolationTests(BaseSetup):
    def test_cross_tenant_product_access_blocked(self):
        self.client.force_authenticate(self.owner_b)
        r = self.client.get(f"/api/product-units/{self.unit.id}/")
        self.assertEqual(r.status_code, 404)

    def test_cross_tenant_request_blocked(self):
        self.client.force_authenticate(self.owner_b)
        r = self.client.get(f"/api/service-requests/{self.req.id}/")
        self.assertEqual(r.status_code, 404)

    def test_duplicate_serial_rejected(self):
        self.client.force_authenticate(self.owner_a)
        r = self.client.post("/api/product-units/", {"model": self.model.id, "serial_no": "SN-001"}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_warranty_boundary(self):
        from datetime import timedelta
        today = date.today()
        self.assertEqual(compute_entitlement(self.reg, today)["status"], "active")
        self.assertEqual(compute_entitlement(self.reg, today + timedelta(days=400))["status"], "expired")


class PermissionTests(BaseSetup):
    def test_customer_cannot_transition_to_approved(self):
        self.client.force_authenticate(self.customer_user)
        r = self.client.post(f"/api/service-requests/{self.req.id}/transition/", {"to_status": "under_review"}, format="json")
        self.assertEqual(r.status_code, 403)

    def test_customer_can_cancel_own_new_request(self):
        self.client.force_authenticate(self.customer_user)
        r = self.client.post(f"/api/service-requests/{self.req.id}/transition/", {"to_status": "cancelled"}, format="json")
        self.assertEqual(r.status_code, 200)

    def test_customer_cannot_decide_claim(self):
        claim = Claim.objects.create(organization=self.org_a, ref_no="CL-1", request=self.req)
        self.client.force_authenticate(self.customer_user)
        r = self.client.post(f"/api/claims/{claim.id}/decide/", {"decision": "approved"}, format="json")
        self.assertEqual(r.status_code, 403)

    def test_manager_can_list_dealers_and_technicians(self):
        self.client.force_authenticate(self.manager)
        self.assertEqual(self.client.get("/api/dealers/").status_code, 200)
        self.assertEqual(self.client.get("/api/technicians/").status_code, 200)

    def test_dealer_can_list_own_claims(self):
        self.client.force_authenticate(self.dealer_user)
        self.assertEqual(self.client.get("/api/claims/").status_code, 200)

    def test_super_admin_platform_overview(self):
        self.client.force_authenticate(self.super_admin)
        r = self.client.get("/api/analytics/overview/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["total_organizations"], 2)

    def test_technician_only_sees_assigned(self):
        Assignment.objects.create(request=self.req, technician=self.tech)
        other = ServiceRequest.objects.create(organization=self.org_a, ref_no="SR-2026-000002", product_unit=self.unit, customer=self.customer, category="X", description="Y")
        self.client.force_authenticate(self.tech_user)
        r = self.client.get("/api/service-requests/")
        ids = [x["id"] for x in r.data["results"]]
        self.assertIn(self.req.id, ids)
        self.assertNotIn(other.id, ids)


class WorkflowTests(BaseSetup):
    def test_claim_approve_and_reject_requires_reason(self):
        claim = Claim.objects.create(organization=self.org_a, ref_no="CL-1", request=self.req)
        self.client.force_authenticate(self.manager)
        r = self.client.post(f"/api/claims/{claim.id}/decide/", {"decision": "rejected"}, format="json")
        self.assertEqual(r.status_code, 400)
        r = self.client.post(f"/api/claims/{claim.id}/decide/", {"decision": "approved"}, format="json")
        self.assertEqual(r.status_code, 200)
        claim.refresh_from_db()
        self.assertEqual(claim.decided_by, self.manager)
        self.assertIsNotNone(claim.decided_at)

    def test_assignment_moves_request_to_assigned(self):
        self.req.status = "approved"
        self.req.save()
        self.client.force_authenticate(self.manager)
        r = self.client.post("/api/assignments/", {"request": self.req.id, "technician": self.tech.id, "service_centre": self.centre.id}, format="json")
        self.assertEqual(r.status_code, 201)
        self.req.refresh_from_db()
        self.assertEqual(self.req.status, "assigned")

    def test_repair_completion_resolves_request(self):
        self.req.status = "in_progress"
        self.req.save()
        repair = Repair.objects.create(organization=self.org_a, ref_no="RP-1", request=self.req, technician=self.tech)
        self.client.force_authenticate(self.tech_user)
        r = self.client.post(f"/api/repairs/{repair.id}/update_status/", {"status": "completed", "repair_notes": "Fixed"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.req.refresh_from_db()
        self.assertEqual(self.req.status, "resolved")

    def test_attachment_rejects_bad_type(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        self.client.force_authenticate(self.manager)
        f = SimpleUploadedFile("x.exe", b"abc", content_type="application/x-msdownload")
        r = self.client.post("/api/attachments/", {"file": f, "request": self.req.id}, format="multipart")
        self.assertEqual(r.status_code, 400)

    def test_customer_portal_products(self):
        self.client.force_authenticate(self.customer_user)
        r = self.client.get("/api/public/portal/products/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.data), 1)

    def test_public_lookup(self):
        r = self.client.get("/api/public/lookup/SN-001/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["warranty"]["status"], "active")
