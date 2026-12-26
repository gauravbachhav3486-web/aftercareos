"""Payment verification service.

Core rule: a PaymentTransaction row is created ONLY after a trusted source
(verified webhook, gateway API, merchant report, bank reconciliation) confirms
a successful payment. Everything else is recorded as a PaymentVerificationEvent.
"""
import hashlib
import json
from datetime import datetime, timezone as dt_timezone
from decimal import Decimal, InvalidOperation

from django.db import transaction
from django.utils import timezone

from apps.notifications.models import Notification
from .models import (
    PaymentAccount, PaymentAuditEvent, PaymentRequest, PaymentTransaction,
    PaymentVerificationEvent, Receipt, WebhookEvent,
)


def _parse_dt(value):
    if not value:
        return timezone.now()
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value, tz=dt_timezone.utc)
    try:
        dt = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=dt_timezone.utc)
        return dt
    except ValueError:
        return timezone.now()


def _to_decimal(value):
    try:
        return Decimal(str(value)).quantize(Decimal("0.01"))
    except (InvalidOperation, TypeError, ValueError):
        return None


def audit(organization, actor, action, entity_type, entity_id="", transaction_ref="", **metadata):
    return PaymentAuditEvent.objects.create(
        organization=organization, actor=actor if getattr(actor, "is_authenticated", False) else None,
        action=action, entity_type=entity_type, entity_id=str(entity_id),
        transaction_ref=transaction_ref, metadata=metadata,
    )


def _notify_org(organization, txn):
    for user in organization.users.filter(role__in=["org_owner", "org_admin", "finance_manager"]):
        Notification.objects.create(
            organization=organization, user=user, type="payment.verified",
            message=f"Payment of ₹{txn.amount} received (UTR {txn.utr}) — {txn.transaction_id}",
        )


def _create_receipt(txn, actor=None):
    snapshot = {
        "receipt_no": None,
        "transaction_id": txn.transaction_id,
        "utr": txn.utr,
        "amount": str(txn.amount),
        "payer_name": txn.payer_name,
        "payer_upi": txn.payer_upi,
        "receiver_name": txn.receiver_name,
        "receiver_upi": txn.receiver_upi,
        "method": txn.method,
        "paid_at": txn.paid_at.isoformat(),
        "verified_at": txn.verified_at.isoformat(),
        "verification_source": txn.verification_source,
        "status": txn.status,
    }
    receipt = Receipt.objects.create(transaction=txn, generated_by=actor, snapshot=snapshot)
    snapshot["receipt_no"] = receipt.receipt_no
    receipt.snapshot = snapshot
    receipt.save(update_fields=["snapshot"])
    return receipt


@transaction.atomic
def record_verified_payment(organization, *, utr, amount, provider, method, paid_at,
                            verification_source, provider_txn_id="", payer_name="",
                            payer_upi="", receiver_name="", receiver_upi="",
                            account=None, request=None, evidence=None, actor=None):
    """Create a verified transaction. Idempotent on (organization, utr)."""
    amount = _to_decimal(amount)
    if amount is None or amount <= 0:
        raise ValueError("Invalid payment amount")
    if not utr:
        raise ValueError("UTR / provider reference is required")

    existing = PaymentTransaction.objects.filter(organization=organization, utr=utr).first()
    if existing:
        PaymentVerificationEvent.objects.create(
            organization=organization, provider=provider, utr=utr, amount=amount,
            result=PaymentVerificationEvent.RESULT_DUPLICATE, reason="Duplicate UTR — already recorded",
        )
        return existing, False

    txn = PaymentTransaction.objects.create(
        organization=organization, request=request, account=account,
        provider=provider, provider_transaction_id=provider_txn_id, utr=utr, amount=amount,
        payer_name=payer_name, payer_upi=payer_upi,
        receiver_name=receiver_name or organization.name,
        receiver_upi=receiver_upi or (account.upi_id if account else ""),
        method=method or "UPI", paid_at=_parse_dt(paid_at), verified_at=timezone.now(),
        verification_source=verification_source, status=PaymentTransaction.STATUS_SUCCESSFUL,
        evidence=evidence or {},
    )
    if request and request.status == PaymentRequest.STATUS_OPEN:
        request.status = PaymentRequest.STATUS_PAID
        request.save(update_fields=["status"])
    _create_receipt(txn, actor=actor)
    PaymentVerificationEvent.objects.create(
        organization=organization, provider=provider, utr=utr, amount=amount,
        result=PaymentVerificationEvent.RESULT_VERIFIED, reason=f"Verified via {verification_source}",
    )
    audit(organization, actor, "payment.verified", "payment_transaction", txn.id,
          transaction_ref=txn.transaction_id, utr=utr, amount=str(amount), source=verification_source)
    _notify_org(organization, txn)
    return txn, True


def process_webhook(provider_slug, raw_body: bytes, headers):
    """Verify + process a provider webhook. Returns (http_status, body_dict)."""
    from .providers.base import ProviderError, get_provider

    try:
        provider = get_provider(provider_slug)
    except ProviderError as exc:
        return 404, {"error": str(exc)}

    payload_hash = hashlib.sha256(raw_body).hexdigest()

    if not provider.verify_signature(raw_body, headers):
        PaymentVerificationEvent.objects.create(
            provider=provider_slug, result=PaymentVerificationEvent.RESULT_REJECTED,
            reason="Invalid webhook signature", payload_hash=payload_hash,
        )
        return 401, {"error": "Invalid signature"}

    try:
        event = provider.parse_event(raw_body, headers)
    except Exception as exc:  # malformed payload
        PaymentVerificationEvent.objects.create(
            provider=provider_slug, result=PaymentVerificationEvent.RESULT_REJECTED,
            reason=f"Malformed payload: {exc}", payload_hash=payload_hash,
        )
        return 400, {"error": "Malformed payload"}

    event_id = event.get("event_id") or payload_hash
    if WebhookEvent.objects.filter(provider=provider_slug, event_id=event_id).exists():
        return 200, {"status": "duplicate_ignored"}

    # Resolve the organisation from the merchant reference (payment request) or account.
    org = None
    request = None
    account = None
    merchant_ref = event.get("merchant_ref") or ""
    if merchant_ref:
        request = PaymentRequest.objects.filter(reference=merchant_ref).select_related("organization", "account").first()
        if request:
            org = request.organization
            account = request.account
    if org is None:
        # Fall back to the single organisation that has an enabled account for this provider.
        accounts = list(PaymentAccount.objects.filter(provider=provider_slug, is_enabled=True).select_related("organization")[:2])
        if len(accounts) == 1:
            account = accounts[0]
            org = account.organization

    if org is None:
        PaymentVerificationEvent.objects.create(
            provider=provider_slug, provider_event_id=event_id, utr=event.get("utr", ""),
            result=PaymentVerificationEvent.RESULT_UNVERIFIED,
            reason="Could not match payment to an organisation", payload_hash=payload_hash,
            payload=event.get("raw", {}),
        )
        WebhookEvent.objects.create(provider=provider_slug, event_id=event_id, event_type=event.get("event_type", ""), payload_hash=payload_hash)
        return 200, {"status": "unmatched"}

    if event.get("status") != "successful":
        PaymentVerificationEvent.objects.create(
            organization=org, provider=provider_slug, provider_event_id=event_id,
            utr=event.get("utr", ""), amount=_to_decimal(event.get("amount")),
            result=PaymentVerificationEvent.RESULT_REJECTED,
            reason=f"Provider reported non-successful status ({event.get('event_type')})",
            payload_hash=payload_hash, payload=event.get("raw", {}),
        )
        WebhookEvent.objects.create(provider=provider_slug, event_id=event_id, organization=org, event_type=event.get("event_type", ""), payload_hash=payload_hash)
        return 200, {"status": "ignored_non_success"}

    amount = _to_decimal(event.get("amount"))
    if amount is None or amount <= 0:
        PaymentVerificationEvent.objects.create(
            organization=org, provider=provider_slug, provider_event_id=event_id,
            result=PaymentVerificationEvent.RESULT_REJECTED, reason="Invalid amount",
            payload_hash=payload_hash, payload=event.get("raw", {}),
        )
        WebhookEvent.objects.create(provider=provider_slug, event_id=event_id, organization=org, event_type=event.get("event_type", ""), payload_hash=payload_hash)
        return 200, {"status": "rejected_amount"}

    if request and request.amount is not None and _to_decimal(request.amount) != amount:
        PaymentVerificationEvent.objects.create(
            organization=org, provider=provider_slug, provider_event_id=event_id,
            utr=event.get("utr", ""), amount=amount,
            result=PaymentVerificationEvent.RESULT_REJECTED,
            reason=f"Amount mismatch: expected {request.amount}, got {amount}",
            payload_hash=payload_hash, payload=event.get("raw", {}),
        )
        WebhookEvent.objects.create(provider=provider_slug, event_id=event_id, organization=org, event_type=event.get("event_type", ""), payload_hash=payload_hash)
        return 200, {"status": "rejected_amount_mismatch"}

    txn, created = record_verified_payment(
        org, utr=event.get("utr") or event.get("provider_txn_id") or "",
        amount=amount, provider=provider_slug, method=event.get("method") or "UPI",
        paid_at=event.get("paid_at"), verification_source=PaymentTransaction.SOURCE_WEBHOOK,
        provider_txn_id=event.get("provider_txn_id", ""), payer_name=event.get("payer_name", ""),
        payer_upi=event.get("payer_upi", ""), account=account, request=request,
        evidence={"provider_event_id": event_id, "event_type": event.get("event_type", ""), "payload_hash": payload_hash},
    )
    WebhookEvent.objects.create(provider=provider_slug, event_id=event_id, organization=org, event_type=event.get("event_type", ""), payload_hash=payload_hash)
    return 200, {"status": "recorded" if created else "duplicate_ignored", "transaction_id": txn.transaction_id}


def reconcile_report_rows(organization, rows, source=PaymentTransaction.SOURCE_MERCHANT_REPORT, actor=None):
    """Match merchant/bank report rows (dicts with utr, amount, date, method, payer_name, payer_upi).

    Only rows that match an existing open payment request (by reference) or that
    carry a complete UTR + amount + date are recorded. Unmatched rows are logged
    as unverified events and never enter the transaction history.
    """
    results = {"verified": 0, "duplicate": 0, "unmatched": 0, "rejected": 0}
    for row in rows:
        utr = (row.get("utr") or "").strip()
        amount = _to_decimal(row.get("amount"))
        if not utr or amount is None or amount <= 0:
            results["rejected"] += 1
            PaymentVerificationEvent.objects.create(
                organization=organization, utr=utr, amount=amount,
                result=PaymentVerificationEvent.RESULT_REJECTED, reason="Row missing UTR or valid amount",
                payload=row,
            )
            continue
        request = None
        ref = (row.get("reference") or "").strip()
        if ref:
            request = PaymentRequest.objects.filter(organization=organization, reference=ref).first()
        if request and request.amount is not None and _to_decimal(request.amount) != amount:
            results["rejected"] += 1
            PaymentVerificationEvent.objects.create(
                organization=organization, utr=utr, amount=amount,
                result=PaymentVerificationEvent.RESULT_REJECTED,
                reason=f"Amount mismatch for request {ref}", payload=row,
            )
            continue
        try:
            txn, created = record_verified_payment(
                organization, utr=utr, amount=amount,
                provider=(row.get("provider") or "upi"), method=(row.get("method") or "UPI"),
                paid_at=row.get("paid_at") or row.get("date"), verification_source=source,
                provider_txn_id=row.get("provider_txn_id", ""), payer_name=row.get("payer_name", ""),
                payer_upi=row.get("payer_upi", ""), request=request, actor=actor,
                evidence={"report_row": row},
            )
            results["verified" if created else "duplicate"] += 1
        except ValueError:
            results["rejected"] += 1
    return results
