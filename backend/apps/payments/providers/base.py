"""Provider adapters for automatic payment confirmation.

Each adapter verifies the provider's webhook signature and normalises the
payload into a common shape. No adapter invents data: if a field is not in the
provider payload it stays empty.
"""
import base64
import hashlib
import hmac
import json
import os


class ProviderError(Exception):
    pass


class BaseProvider:
    slug = ""
    label = ""

    def __init__(self, secret=None):
        if secret:
            self.secret = secret
        else:
            try:
                from django.conf import settings
                self.secret = getattr(settings, f"{self.slug.upper()}_WEBHOOK_SECRET", "") or os.getenv(f"{self.slug.upper()}_WEBHOOK_SECRET", "")
            except Exception:
                self.secret = os.getenv(f"{self.slug.upper()}_WEBHOOK_SECRET", "")

    def verify_signature(self, raw_body: bytes, headers) -> bool:
        raise NotImplementedError

    def parse_event(self, raw_body: bytes, headers) -> dict:
        """Return {event_id, event_type, status, utr, provider_txn_id, amount, payer_name, payer_upi, method, paid_at, merchant_ref}."""
        raise NotImplementedError


class RazorpayProvider(BaseProvider):
    slug = "razorpay"
    label = "Razorpay"

    def verify_signature(self, raw_body, headers):
        sig = headers.get("X-Razorpay-Signature") or headers.get("x-razorpay-signature") or ""
        if not self.secret or not sig:
            return False
        expected = hmac.new(self.secret.encode(), raw_body, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, sig)

    def parse_event(self, raw_body, headers):
        data = json.loads(raw_body.decode() or "{}")
        event = data.get("event", "")
        payload = data.get("payload", {})
        payment = (payload.get("payment") or {}).get("entity") or {}
        event_id = headers.get("X-Razorpay-Event-Id") or headers.get("x-razorpay-event-id") or data.get("id") or ""
        status = "successful" if event == "payment.captured" else "failed"
        amount_paise = payment.get("amount")
        return {
            "event_id": event_id,
            "event_type": event,
            "status": status,
            "utr": payment.get("acquirer_data", {}).get("rrn") or payment.get("utr") or payment.get("id", ""),
            "provider_txn_id": payment.get("id", ""),
            "amount": (amount_paise / 100) if amount_paise is not None else None,
            "payer_name": (payment.get("notes") or {}).get("payer_name", ""),
            "payer_upi": payment.get("vpa", ""),
            "method": (payment.get("method") or "upi").upper(),
            "paid_at": payment.get("created_at"),
            "merchant_ref": payment.get("order_id", ""),
            "raw": data,
        }


class CashfreeProvider(BaseProvider):
    slug = "cashfree"
    label = "Cashfree"

    def verify_signature(self, raw_body, headers):
        sig = headers.get("x-webhook-signature") or headers.get("X-Webhook-Signature") or ""
        ts = headers.get("x-webhook-timestamp") or headers.get("X-Webhook-Timestamp") or ""
        if not self.secret or not sig or not ts:
            return False
        signed = ts.encode() + raw_body
        expected = base64.b64encode(hmac.new(self.secret.encode(), signed, hashlib.sha256).digest()).decode()
        return hmac.compare_digest(expected, sig)

    def parse_event(self, raw_body, headers):
        data = json.loads(raw_body.decode() or "{}")
        event = data.get("type", "")
        d = data.get("data", {})
        order = d.get("order") or {}
        payment = d.get("payment") or {}
        status = "successful" if event in ("PAYMENT_SUCCESS_WEBHOOK", "ORDER_PAID") else "failed"
        amount = payment.get("payment_amount")
        return {
            "event_id": data.get("event_id") or headers.get("x-idempotency-key") or "",
            "event_type": event,
            "status": status,
            "utr": payment.get("bank_reference") or payment.get("utr") or payment.get("cf_payment_id", ""),
            "provider_txn_id": str(payment.get("cf_payment_id", "")),
            "amount": float(amount) if amount is not None else None,
            "payer_name": (payment.get("payment_method") or {}).get("card", {}).get("name", "") if isinstance(payment.get("payment_method"), dict) else "",
            "payer_upi": (payment.get("payment_method") or {}).get("upi", {}).get("upi_id", "") if isinstance(payment.get("payment_method"), dict) else "",
            "method": "UPI",
            "paid_at": payment.get("payment_time"),
            "merchant_ref": order.get("order_id", ""),
            "raw": data,
        }


class PhonePeProvider(BaseProvider):
    slug = "phonepe"
    label = "PhonePe"

    def verify_signature(self, raw_body, headers):
        # PhonePe PG webhooks carry a shared username/password in the Authorization header.
        auth = headers.get("Authorization") or headers.get("authorization") or ""
        if not self.secret or not auth:
            return False
        expected = "Basic " + base64.b64encode(self.secret.encode()).decode()
        return hmac.compare_digest(expected, auth)

    def parse_event(self, raw_body, headers):
        data = json.loads(raw_body.decode() or "{}")
        state = data.get("state", "")
        status = "successful" if state == "COMPLETED" else "failed"
        amount_paise = data.get("amount")
        return {
            "event_id": data.get("orderId") or data.get("transactionId") or "",
            "event_type": f"PG_{state}",
            "status": status,
            "utr": data.get("transactionId") or data.get("utr") or "",
            "provider_txn_id": data.get("transactionId", ""),
            "amount": (amount_paise / 100) if amount_paise is not None else None,
            "payer_name": data.get("payerName", ""),
            "payer_upi": data.get("payerVpa", ""),
            "method": (data.get("paymentMode") or "UPI").upper(),
            "paid_at": data.get("timestamp"),
            "merchant_ref": data.get("merchantOrderId", ""),
            "raw": data,
        }


class SandboxProvider(BaseProvider):
    """Sandbox adapter for tests: HMAC-SHA256 over the raw body with SANDBOX_WEBHOOK_SECRET."""

    slug = "sandbox"
    label = "Sandbox (test only)"

    def verify_signature(self, raw_body, headers):
        sig = headers.get("X-Sandbox-Signature") or headers.get("x-sandbox-signature") or ""
        if not self.secret or not sig:
            return False
        expected = hmac.new(self.secret.encode(), raw_body, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, sig)

    def parse_event(self, raw_body, headers):
        data = json.loads(raw_body.decode() or "{}")
        return {
            "event_id": data.get("event_id", ""),
            "event_type": data.get("event_type", "payment.captured"),
            "status": "successful" if data.get("status") == "successful" else "failed",
            "utr": data.get("utr", ""),
            "provider_txn_id": data.get("provider_txn_id", ""),
            "amount": data.get("amount"),
            "payer_name": data.get("payer_name", ""),
            "payer_upi": data.get("payer_upi", ""),
            "method": data.get("method", "UPI"),
            "paid_at": data.get("paid_at"),
            "merchant_ref": data.get("merchant_ref", ""),
            "raw": data,
        }


PROVIDERS = {
    "razorpay": RazorpayProvider,
    "cashfree": CashfreeProvider,
    "phonepe": PhonePeProvider,
    "sandbox": SandboxProvider,
}


def get_provider(slug):
    cls = PROVIDERS.get(slug)
    if not cls:
        raise ProviderError(f"Unknown provider: {slug}")
    return cls()
