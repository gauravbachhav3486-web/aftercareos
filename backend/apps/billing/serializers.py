from rest_framework import serializers
from .models import Invoice, Plan, Subscription


class PlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plan
        fields = ["id", "name", "price_monthly", "price_annual", "user_limit", "request_limit", "features"]


class SubscriptionSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source="plan.name", read_only=True)

    class Meta:
        model = Subscription
        fields = ["id", "plan", "plan_name", "billing_cycle", "status", "current_period_end"]


class InvoiceSerializer(serializers.ModelSerializer):
    label = serializers.SerializerMethodField()

    class Meta:
        model = Invoice
        fields = ["id", "amount", "status", "is_simulated", "label", "issued_at", "paid_at"]

    def get_label(self, obj):
        return "Demo invoice — no payment was taken" if obj.is_simulated else ""
