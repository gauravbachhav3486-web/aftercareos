from rest_framework import serializers
from .models import Registration, WarrantyPolicy, WarrantyRule


class WarrantyRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = WarrantyRule
        fields = ["id", "component", "duration_months"]


class WarrantyPolicySerializer(serializers.ModelSerializer):
    rules = WarrantyRuleSerializer(many=True, required=False)

    class Meta:
        model = WarrantyPolicy
        fields = ["id", "name", "duration_months", "start_basis", "scope", "is_active", "rules", "created_at"]

    def create(self, validated_data):
        rules = validated_data.pop("rules", [])
        policy = WarrantyPolicy.objects.create(**validated_data)
        for r in rules:
            WarrantyRule.objects.create(policy=policy, **r)
        return policy

    def update(self, instance, validated_data):
        rules = validated_data.pop("rules", None)
        for k, v in validated_data.items():
            setattr(instance, k, v)
        instance.save()
        if rules is not None:
            instance.rules.all().delete()
            for r in rules:
                WarrantyRule.objects.create(policy=instance, **r)
        return instance


class RegistrationSerializer(serializers.ModelSerializer):
    serial_no = serializers.CharField(source="product_unit.serial_no", read_only=True)
    model_name = serializers.CharField(source="product_unit.model.name", read_only=True)

    class Meta:
        model = Registration
        fields = ["id", "product_unit", "serial_no", "model_name", "customer", "dealer", "policy", "invoice_date", "purchase_price", "created_at"]
