"""Synthetic demo data only. No real customer information."""
from datetime import date, timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import Organization, User
from apps.billing.models import Invoice, Plan, Subscription
from apps.catalog.models import ProductCategory, ProductModel, ProductUnit
from apps.claims.models import Claim, ClaimEvent
from apps.network.models import Assignment, Dealer, Repair, RepairPart, ServiceCentre, Technician
from apps.notifications.models import Notification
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
        Invoice.objects.create(organization=org, subscription=org.subscription, amount=199, status="paid", is_simulated=True)

        def mkuser(email, role, first):
            return User.objects.create_user(username=email, email=email, password="Demo@12345", first_name=first, role=role, organization=org)

        owner = mkuser("owner@aquapure.example", User.ROLE_ORG_OWNER, "Ravi")
        admin = mkuser("admin@aquapure.example", User.ROLE_ORG_ADMIN, "Neha")
        manager = mkuser("manager@aquapure.example", User.ROLE_SERVICE_MANAGER, "Amit")
        dealer_user = mkuser("dealer@aquapure.example", User.ROLE_DEALER, "Suresh")
        tech_user = mkuser("tech@aquapure.example", User.ROLE_TECHNICIAN, "Vikas")
        customer_user = mkuser("customer@example.com", User.ROLE_CUSTOMER, "Priya")
        User.objects.create_superuser(username="super@aftercareos.example", email="super@aftercareos.example", password="Demo@12345", role=User.ROLE_SUPER_ADMIN)

        dealer = Dealer.objects.create(organization=org, user=dealer_user, name="Suresh Traders", contact="suresh@example.com", phone="9000000010", territory="Pune", verification_status="verified")
        centre = ServiceCentre.objects.create(organization=org, name="Pune Service Hub", address="Baner, Pune", phone="9000000020", service_regions="Pune, Pimpri", capacity_per_day=8, verification_status="verified")
        tech = Technician.objects.create(organization=org, user=tech_user, service_centre=centre, name="Vikas Patil", phone="9000000030", skills="RO, motor, electrical")

        cat = ProductCategory.objects.create(organization=org, name="Water Purifiers")
        model = ProductModel.objects.create(organization=org, category=cat, name="AquaPure RO 7L", sku="AP-RO-7L")
        model2 = ProductModel.objects.create(organization=org, category=cat, name="AquaPure UV 5L", sku="AP-UV-5L")
        policy = WarrantyPolicy.objects.create(organization=org, name="Standard 12-month warranty", duration_months=12, start_basis="invoice_date", scope="Full unit")
        WarrantyRule.objects.create(policy=policy, component="Motor", duration_months=12)
        WarrantyRule.objects.create(policy=policy, component="Membrane", duration_months=6)

        customer = Customer.objects.create(organization=org, user=customer_user, name="Priya Sharma", phone="9000000001", email="customer@example.com", address="Kothrud, Pune")

        units = []
        for i in range(1, 9):
            u = ProductUnit.objects.create(organization=org, model=model if i <= 6 else model2, serial_no=f"AP-2026-{i:04d}", mfg_date=date.today() - timedelta(days=200), status="registered")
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
                claim = Claim.objects.create(organization=org, ref_no=f"CL-2026-{i+1:06d}", request=req,
                                             description="Synthetic demo claim for testing.",
                                             decision="pending" if i == 0 else ("approved" if i == 1 else "rejected"),
                                             decision_type="repair" if i == 1 else "", reason="" if i != 2 else "Physical damage not covered",
                                             decided_by=None if i == 0 else manager,
                                             decided_at=None if i == 0 else timezone.now())
                ClaimEvent.objects.create(claim=claim, to_decision="pending", actor=manager, note="Claim submitted")
                if i > 0:
                    ClaimEvent.objects.create(claim=claim, from_decision="pending", to_decision=claim.decision, actor=manager, note=claim.reason)
            if st in ("assigned", "in_progress", "waiting_parts", "resolved", "closed"):
                Assignment.objects.create(request=req, service_centre=centre, technician=tech, assigned_by=manager)
            if st in ("in_progress", "waiting_parts", "resolved", "closed"):
                rstatus = {"in_progress": "in_progress", "waiting_parts": "waiting_parts", "resolved": "completed", "closed": "completed"}[st]
                repair = Repair.objects.create(
                    organization=org, ref_no=f"RP-2026-{i+1:06d}", request=req, technician=tech,
                    diagnosis="Synthetic diagnosis: blocked filter and worn seal.",
                    repair_notes="Synthetic repair note: filter replaced, leak test passed.",
                    replacement_details="Sediment filter, O-ring",
                    status=rstatus,
                    started_at=timezone.now() - timedelta(days=2),
                    completed_at=timezone.now() - timedelta(days=1) if rstatus == "completed" else None,
                )
                RepairPart.objects.create(repair=repair, name="Sediment filter", quantity=1, cost=450)
                RepairPart.objects.create(repair=repair, name="O-ring", quantity=2, cost=60)

        Notification.objects.create(organization=org, user=owner, email=owner.email, type="service_request_created",
                                    message="New service request SR-2026-000001 for AP-2026-0001.")
        Notification.objects.create(organization=org, user=manager, email=manager.email, type="claim_submitted",
                                    message="Claim CL-2026-000001 is awaiting review.")
        Notification.objects.create(organization=org, user=tech_user, email=tech_user.email, type="request_assigned",
                                    message="Request SR-2026-000004 assigned to you.")
        Notification.objects.create(organization=org, user=customer_user, email=customer_user.email, type="repair_completed",
                                    message="Repair RP-2026-000007 for request SR-2026-000007 is complete.")

        self.stdout.write(self.style.SUCCESS("Seeded synthetic demo data."))
        self.stdout.write("Login: owner@aquapure.example / Demo@12345 (and admin/manager/dealer/tech/customer @aquapure.example)")
