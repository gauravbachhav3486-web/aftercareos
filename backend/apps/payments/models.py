import hashlib
import json
import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone


def new_reference(prefix="ACO-PAY"):
    return f"{prefix}-{uuid.uuid4().hex[:10].upper()}"


def new_txn_id():
    return new_reference("ACO-TXN")


def new_receipt_no():
    return new_reference("ACO-RCPT")


class PaymentAccount(models.Model):
    """An organisation's own UPI collection account (QR + UPI ID)."""

    PROVIDER_PHONEPE = "phonepe"
    PROVIDER_GPAY = "gpay"
    PROVIDER_UPI = "upi"
    PROVIDER_OTHER = "other"
    PROVIDERS = [
        (PROVIDER_PHONEPE, "PhonePe"),
        (PROVIDER_GPAY, "Google Pay"),
        (PROVIDER_UPI, "UPI"),
        (PROVIDER_OTHER, "Other"),
    ]

    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="payment_accounts")
    provider = models.CharField(max_length=20, choices=PROVIDERS, default=PROVIDER_UPI)
    label = models.CharField(max_length=120)
    upi_id = models.CharField(max_length=120, blank=True)
    qr_image = models.ImageField(upload_to="payment_qr/", blank=True, null=True)
    is_default = models.BooleanField(default=False)
    is_enabled = models.BooleanField(default=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="payment_accounts_created")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_default", "label"]
        constraints = [
            models.UniqueConstraint(fields=["organization", "provider", "upi_id"], name="uniq_org_provider_upi"),
        ]

    def __str__(self):
        return f"{self.label} ({self.provider})"


class PaymentRequest(models.Model):
    """A dynamic, amount-specific payment request shown to a customer."""

    STATUS_OPEN = "open"
    STATUS_PAID = "paid"
    STATUS_EXPIRED = "expired"
    STATUS_CANCELLED = "cancelled"
    STATUSES = [
        (STATUS_OPEN, "Open"),
        (STATUS_PAID, "Paid"),
        (STATUS_EXPIRED, "Expired"),
        (STATUS_CANCELLED, "Cancelled"),
    ]

    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="payment_requests")
    account = models.ForeignKey(PaymentAccount, null=True, blank=True, on_delete=models.SET_NULL, related_name="requests")
    reference = models.CharField(max_length=40, unique=True, default=new_reference)
    amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    purpose = models.CharField(max_length=200, blank=True)
    customer_name = models.CharField(max_length=120, blank=True)
    status = models.CharField(max_length=20, choices=STATUSES, default=STATUS_OPEN)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="payment_requests_created")
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["organization", "status"])]

    def __str__(self):
        return self.reference


class PaymentTransaction(models.Model):
    """ONLY verified, successful payments live here. No pending/failed rows."""

    STATUS_SUCCESSFUL = "successful"
    STATUSES = [(STATUS_SUCCESSFUL, "Successful")]

    SOURCE_GATEWAY_API = "gateway_api"
    SOURCE_WEBHOOK = "webhook"
    SOURCE_MERCHANT_REPORT = "merchant_report"
    SOURCE_BANK_RECON = "bank_recon"
    SOURCES = [
        (SOURCE_GATEWAY_API, "Payment gateway API"),
        (SOURCE_WEBHOOK, "Verified provider webhook"),
        (SOURCE_MERCHANT_REPORT, "Merchant transaction report"),
        (SOURCE_BANK_RECON, "Bank statement reconciliation"),
    ]

    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="payment_transactions")
    request = models.ForeignKey(PaymentRequest, null=True, blank=True, on_delete=models.SET_NULL, related_name="transactions")
    account = models.ForeignKey(PaymentAccount, null=True, blank=True, on_delete=models.SET_NULL, related_name="transactions")
    transaction_id = models.CharField(max_length=40, unique=True, default=new_txn_id)
    provider = models.CharField(max_length=20, choices=PaymentAccount.PROVIDERS, default=PaymentAccount.PROVIDER_UPI)
    provider_transaction_id = models.CharField(max_length=120, blank=True)
    utr = models.CharField(max_length=120)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    payer_name = models.CharField(max_length=120, blank=True)
    payer_upi = models.CharField(max_length=120, blank=True)
    receiver_name = models.CharField(max_length=200)
    receiver_upi = models.CharField(max_length=120, blank=True)
    method = models.CharField(max_length=40, default="UPI")
    paid_at = models.DateTimeField()
    verified_at = models.DateTimeField(default=timezone.now)
    verification_source = models.CharField(max_length=30, choices=SOURCES)
    status = models.CharField(max_length=20, choices=STATUSES, default=STATUS_SUCCESSFUL)
    evidence = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-paid_at"]
        constraints = [
            models.UniqueConstraint(fields=["organization", "utr"], name="uniq_org_utr"),
            models.CheckConstraint(check=models.Q(amount__gt=0), name="payment_amount_positive"),
        ]
        indexes = [
            models.Index(fields=["organization", "paid_at"]),
            models.Index(fields=["organization", "method"]),
        ]

    def __str__(self):
        return f"{self.transaction_id} {self.amount}"


class PaymentVerificationEvent(models.Model):
    """Internal verification attempts — never shown as completed payments."""

    RESULT_VERIFIED = "verified"
    RESULT_REJECTED = "rejected"
    RESULT_DUPLICATE = "duplicate"
    RESULT_UNVERIFIED = "unverified"
    RESULTS = [
        (RESULT_VERIFIED, "Verified"),
        (RESULT_REJECTED, "Rejected"),
        (RESULT_DUPLICATE, "Duplicate"),
        (RESULT_UNVERIFIED, "Unverified"),
    ]

    organization = models.ForeignKey("accounts.Organization", null=True, blank=True, on_delete=models.CASCADE, related_name="payment_verification_events")
    provider = models.CharField(max_length=20, blank=True)
    provider_event_id = models.CharField(max_length=160, blank=True)
    utr = models.CharField(max_length=120, blank=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    result = models.CharField(max_length=20, choices=RESULTS)
    reason = models.CharField(max_length=300, blank=True)
    payload_hash = models.CharField(max_length=64, blank=True)
    payload = models.JSONField(default=dict, blank=True)
    received_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-received_at"]
        indexes = [models.Index(fields=["organization", "result"])]


class PaymentAuditEvent(models.Model):
    """Append-only, hash-chained financial audit trail."""

    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE, related_name="payment_audit_events")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="payment_audit_events")
    action = models.CharField(max_length=80)
    entity_type = models.CharField(max_length=60)
    entity_id = models.CharField(max_length=80, blank=True)
    transaction_ref = models.CharField(max_length=80, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    prev_hash = models.CharField(max_length=64, blank=True)
    entry_hash = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["organization", "created_at"])]

    def save(self, *args, **kwargs):
        if not self.entry_hash:
            last = PaymentAuditEvent.objects.filter(organization_id=self.organization_id).order_by("-id").first()
            self.prev_hash = last.entry_hash if last else ""
            body = json.dumps({
                "org": self.organization_id, "actor": self.actor_id, "action": self.action,
                "entity_type": self.entity_type, "entity_id": self.entity_id,
                "transaction_ref": self.transaction_ref, "metadata": self.metadata,
                "prev": self.prev_hash,
            }, sort_keys=True, default=str)
            self.entry_hash = hashlib.sha256(body.encode()).hexdigest()
        super().save(*args, **kwargs)


class Receipt(models.Model):
    transaction = models.OneToOneField(PaymentTransaction, on_delete=models.CASCADE, related_name="receipt")
    receipt_no = models.CharField(max_length=40, unique=True, default=new_receipt_no)
    generated_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="receipts_generated")
    generated_at = models.DateTimeField(auto_now_add=True)
    snapshot = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["-generated_at"]


class WebhookEvent(models.Model):
    """Idempotency ledger for provider webhooks."""

    provider = models.CharField(max_length=20)
    event_id = models.CharField(max_length=160)
    organization = models.ForeignKey("accounts.Organization", null=True, blank=True, on_delete=models.CASCADE, related_name="webhook_events")
    event_type = models.CharField(max_length=80, blank=True)
    payload_hash = models.CharField(max_length=64, blank=True)
    processed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["provider", "event_id"], name="uniq_provider_event"),
        ]
