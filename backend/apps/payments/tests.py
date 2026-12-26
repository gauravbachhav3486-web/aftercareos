import hashlib
import hmac
import json
from decimal import Decimal

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.accounts.models import Organization, User
from .models import PaymentAccount, PaymentRequest, PaymentTransaction, PaymentVerificationEvent
from .services import reconcile_report_rows


def sign(body: bytes, secret: str) -> str:
    return hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()


@override_settings(SANDBOX_WEBHOOK_SECRET="test-secret")
class PaymentWebhookTests(TestCase):
    def setUp(self):
        self.org = Organization.objects.create(name="Acme Solar")
        self.owner = User.objects.create_user(username="o@acme.test", email="o@acme.test", password="pass12345",
                                              role=User.ROLE_ORG_OWNER, organization=self.org)
        self.account = PaymentAccount.objects.create(organization=self.org, provider="sandbox", label="Main UPI",
                                                     upi_id="acme@upi", is_default=True)
        self.req = PaymentRequest.objects.create(organization=self.org, account=self.account,
                                                 amount=Decimal("500.00"), purpose="Repair")
        self.client = APIClient()

    def _post(self, payload, secret="test-secret"):
        body = json.dumps(payload).encode()
        return self.client.post("/api/payments/webhooks/sandbox/", data=body, content_type="application/json",
                                HTTP_X_SANDBOX_SIGNATURE=sign(body, secret))

    def test_valid_webhook_creates_verified_transaction(self):
        r = self._post({"event_id": "evt_1", "status": "successful", "utr": "UTR123", "amount": 500,
                        "provider_txn_id": "pay_1", "merchant_ref": self.req.reference, "method": "UPI",
                        "paid_at": "2026-12-26T10:00:00Z"})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["status"], "recorded")
        txn = PaymentTransaction.objects.get(utr="UTR123")
        self.assertEqual(txn.status, "successful")
        self.assertEqual(txn.amount, Decimal("500.00"))
        self.assertTrue(hasattr(txn, "receipt"))
        self.req.refresh_from_db()
        self.assertEqual(self.req.status, "paid")

    def test_invalid_signature_rejected(self):
        r = self._post({"event_id": "evt_2", "status": "successful", "utr": "UTR2", "amount": 500}, secret="wrong")
        self.assertEqual(r.status_code, 401)
        self.assertEqual(PaymentTransaction.objects.count(), 0)
        self.assertEqual(PaymentVerificationEvent.objects.filter(result="rejected").count(), 1)

    def test_duplicate_webhook_is_idempotent(self):
        payload = {"event_id": "evt_3", "status": "successful", "utr": "UTR3", "amount": 500,
                   "merchant_ref": self.req.reference}
        self._post(payload)
        r = self._post(payload)
        self.assertEqual(r.data["status"], "duplicate_ignored")
        self.assertEqual(PaymentTransaction.objects.count(), 1)

    def test_amount_mismatch_rejected(self):
        r = self._post({"event_id": "evt_4", "status": "successful", "utr": "UTR4", "amount": 100,
                        "merchant_ref": self.req.reference})
        self.assertEqual(r.data["status"], "rejected_amount_mismatch")
        self.assertEqual(PaymentTransaction.objects.count(), 0)

    def test_failed_payment_not_recorded(self):
        r = self._post({"event_id": "evt_5", "status": "failed", "utr": "UTR5", "amount": 500,
                        "merchant_ref": self.req.reference})
        self.assertEqual(r.data["status"], "ignored_non_success")
        self.assertEqual(PaymentTransaction.objects.count(), 0)

    def test_reconcile_report_rows(self):
        res = reconcile_report_rows(self.org, [
            {"utr": "UTR9", "amount": "250.00", "date": "2026-12-26T09:00:00Z", "method": "UPI"},
            {"utr": "", "amount": "10"},
        ])
        self.assertEqual(res["verified"], 1)
        self.assertEqual(res["rejected"], 1)
        self.assertEqual(PaymentTransaction.objects.count(), 1)


class PaymentPermissionTests(TestCase):
    def setUp(self):
        self.org = Organization.objects.create(name="Org A")
        self.other = Organization.objects.create(name="Org B")
        self.owner = User.objects.create_user(username="a@a.test", email="a@a.test", password="pass12345",
                                              role=User.ROLE_ORG_OWNER, organization=self.org)
        self.auditor = User.objects.create_user(username="aud@a.test", email="aud@a.test", password="pass12345",
                                                role="auditor", organization=self.org)
        self.other_owner = User.objects.create_user(username="b@b.test", email="b@b.test", password="pass12345",
                                                    role=User.ROLE_ORG_OWNER, organization=self.other)
        self.client = APIClient()

    def test_auditor_cannot_create_account(self):
        self.client.force_authenticate(self.auditor)
        r = self.client.post("/api/payments/payment-accounts/", {"provider": "upi", "label": "X", "upi_id": "x@upi"})
        self.assertEqual(r.status_code, 403)

    def test_owner_can_create_account(self):
        self.client.force_authenticate(self.owner)
        r = self.client.post("/api/payments/payment-accounts/", {"provider": "upi", "label": "X", "upi_id": "x@upi"})
        self.assertEqual(r.status_code, 201)

    def test_tenant_isolation(self):
        PaymentAccount.objects.create(organization=self.org, provider="upi", label="A", upi_id="a@upi")
        self.client.force_authenticate(self.other_owner)
        r = self.client.get("/api/payments/payment-accounts/")
        self.assertEqual(r.data["count"], 0)
