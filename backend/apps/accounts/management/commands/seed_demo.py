"""Synthetic demo data only. No real customer information."""
from datetime import date, timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import Organization, User
from apps.billing.models import Invoice, Plan, Subscription
from apps.catalog.models import ProductCategory, ProductModel, ProductUnit
from apps.claims.models import Claim
from apps.network.models import Assignment, Dealer, ServiceCentre, Technician
from apps.service.models import Customer, RequestEvent, ServiceRequest
from apps.warranty.models import Registration, WarrantyPolicy, WarrantyRule


class Command(BaseCommand):
    help = "Seed synthetic demo data for AftercareOS"

    def handle(self, *args, **options):
        if Organization.objects.exists():
            self.stdout.write("Data already exists — skipping seed.")
            return

        plans = [
            ("Starter", 99, 990, 2, 50, ["Products", "Warranty", "Service requests", "Customer portal"]),
            ("Growth", 199, 1990, 5, 200, ["Claims", "Dealer portal", "Technician portal", "Analytics"]),
            ("Business", 399, 3990, 15, 1000, ["Service centres", "Audit export", "Priority support"]),
        ]
        plan_objs = {}
        for name, m, a, ul, rl, feats in plans:
            plan_objs[name] = Plan.objects.create(name=name, price_monthly=m, price_annual=a, user_limit=ul, request_limit=rl, features=feats)

        org = Organization.objects.create(name="AquaPure Water Systems", industry="water_purifier", contact_email="hello@aquapure.example", phone="9876543210")
        Subscription.objects.create(organization=org, plan=plan_objs["Growth"], billing_cycle="monthly", status="active", current_period_end=date.today() + timedelta(days=30))
        Invoice.objects.create(organization=org, subscription=org.subscription, amount=199, status="paid", is_synthetic=True) if False else Invoice.objects.create(organization=org, subscription=org.subscription, amount=199, status="paid", is_simulated=True)

        def mkuser(email, role, first):
            return User.objects.create_user(username=email, email=email, password="Demo@12345", first_name=first, role=role, organization=org)

        owner = mkuser("owner@aquapure.example", User.ROLE_ORG_OWNER, "Ravi")
        admin = mkuser("admin@aquapure.example", User.ROLE_ORG_ADMIN, "Neha")
        manager = mkuser("manager@aquapure.example", User.ROLE_SERVICE_MANAGER, "Amit")
        dealer_user = mkuser("dealer@aquapure.example", User.ROLE_DEALER, "Suresh")
        tech_user = mkuser("tech@aquapure.example", User.ROLE_TECHNICIAN, "Vikas")
        customer_user = mkuser("customer@example.com", User.ROLE_CUSTOMER, "Priya")
        User.objects.create_superuser(username="super@aftercareos.example", email="super@aftercareos.example", password="Demo@12345", role=User.ROLE_SUPER_ADMIN)

        dealer = Dealer.objects.create(organization=org, user=dealer_user, name="Suresh Traders", contact="suresh@example.com", territory="Pune", verification_status="verified")
        centre = ServiceCentre.objects.create(organization=org, name="Pune Service Hub", address="Baner, Pune", service_regions="Pune, Pimpri", capacity_per_day=8, verification_status="verified")
        tech = Technician.objects.create(organization=org, user=tech_user, service_centre=centre, name="Vikas Patil", skills="RO, motor, electrical")

        cat = ProductCategory.objects.create(organization=org, name="Water Purifiers")
        model = ProductModel.objects.create(organization=org, category=cat, name="AquaPure RO 7L", sku="AP-RO-7L")
        policy = WarrantyPolicy.objects.create(organization=org, name="Standard 12-month warranty", duration_months=12, start_basis="invoice_date", scope="Full unit")
        WarrantyRule.objects.create(policy=policy, component="Motor", duration_months=12)
        WarrantyRule.objects.create(policy=policy, component="Membrane", duration_months=6)

        customer = Customer.objects.create(organization=org, name="Priya Sharma", phone="9000000001", email="customer@example.com", address="Kothrud, Pune")

        units = []
        for i in range(1, 9):
            u = ProductUnit.objects.create(organization=org, model=model, serial_no=f"AP-2026-{i:04d}", mfg_date=date.today() - timedelta(days=200), status="registered")
            units.append(u)
            Registration.objects.create(organization=org, product_unit=u, customer=customer, dealer=dealer, policy=policy,
                                        invoice_date=date.today() - timedelta(days=120 if i < 7 else 400), purchase_price=8999)

        statuses = ["submitted", "under_review", "approved", "assigned", "in_progress", "waiting_parts", "resolved", "closed"]
        for i, st in enumerate(statuses):
            req = ServiceRequest.objects.create(
                organization=org, ref_no=f"SR-2026-{i+1:06d}", product_unit=units[i], customer=customer, dealer=dealer,
                category="Leakage" if i % 2 == 0 else "Motor noise", description="Synthetic demo complaint for testing.",
                preferred_contact="9000000001", status=st,
                closed_at=timezone.now() if st in ("resolved", "closed") else None,
            )
            RequestEvent.objects.create(request=req, to_status="submitted", actor=customer_user, note="Request created")
            if st != "submitted":
                RequestEvent.objects.create(request=req, from_status="submitted", to_status=st, actor=manager, note="Status updated")
            if i < 3:
                Claim.objects.create(organization=org, ref_no=f"CL-2026-{i+1:06d}", request=req,
                                     decision="pending" if i == 0 else ("approved" if i == 1 else "rejected"),
                                     decision_type="repair" if i == 1 else "", reason="" if i != 2 else "Physical damage not covered")
            # Assign the technician to the requests that are already in the field,
            # so the technician login has real work to see and update.
            if st in ("assigned", "in_progress", "waiting_parts", "resolved", "closed"):
                Assignment.objects.create(request=req, service_centre=centre, technician=tech, assigned_by=manager)

        self.stdout.write(self.style.SUCCESS("Seeded synthetic demo data."))
        self.stdout.write("Login: owner@aquapure.example / Demo@12345 (and admin/manager/dealer/tech/customer @aquapure.example)")
