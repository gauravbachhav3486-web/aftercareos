from rest_framework import serializers

from .models import (
    PaymentAccount, PaymentAuditEvent, PaymentRequest, PaymentTransaction,
    PaymentVerificationEvent, Receipt,
)


class PaymentAccountSerializer(serializers.ModelSerializer):
    qr_url = serializers.SerializerMethodField()

    class Meta:
        model = PaymentAccount
        fields = ["id", "provider", "label", "upi_id", "qr_image", "qr_url", "is_default", "is_enabled", "created_at", "updated_at"]
        read_only_fields = ["created_at", "updated_at"]

    def get_qr_url(self, obj):
        if not obj.qr_image:
            return ""
        request = self.context.get("request")
        url = obj.qr_image.url
        return request.build_absolute_uri(url) if request else url


class PaymentRequestSerializer(serializers.ModelSerializer):
    account_label = serializers.CharField(source="account.label", read_only=True, default="")
    provider = serializers.CharField(source="account.provider", read_only=True, default="")

    class Meta:
        model = PaymentRequest
        fields = ["id", "reference", "account", "account_label", "provider", "amount", "purpose",
                  "customer_name", "status", "created_at", "expires_at"]
        read_only_fields = ["reference", "status", "created_at"]


class ReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receipt
        fields = ["receipt_no", "generated_at", "snapshot"]


class PaymentTransactionSerializer(serializers.ModelSerializer):
    receipt_no = serializers.SerializerMethodField()
    request_reference = serializers.CharField(source="request.reference", read_only=True, default="")

    class Meta:
        model = PaymentTransaction
        fields = [
            "id", "transaction_id", "utr", "provider_transaction_id", "amount", "payer_name",
            "payer_upi", "receiver_name", "receiver_upi", "provider", "method", "paid_at",
            "verified_at", "verification_source", "status", "request_reference", "receipt_no",
            "created_at",
        ]

    def get_receipt_no(self, obj):
        receipt = getattr(obj, "receipt", None)
        return receipt.receipt_no if receipt else ""


class PaymentAuditEventSerializer(serializers.ModelSerializer):
    actor_email = serializers.CharField(source="actor.email", read_only=True, default="")

    class Meta:
        model = PaymentAuditEvent
        fields = ["id", "actor_email", "action", "entity_type", "entity_id", "transaction_ref",
                  "metadata", "prev_hash", "entry_hash", "created_at"]


class PaymentVerificationEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentVerificationEvent
        fields = ["id", "provider", "provider_event_id", "utr", "amount", "result", "reason", "received_at"]
