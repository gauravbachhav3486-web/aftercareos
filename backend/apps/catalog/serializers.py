from rest_framework import serializers
from .models import ProductCategory, ProductModel, ProductUnit


class ProductCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductCategory
        fields = ["id", "name"]


class ProductModelSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True, default="")

    class Meta:
        model = ProductModel
        fields = ["id", "name", "sku", "description", "category", "category_name", "created_at"]


class ProductUnitSerializer(serializers.ModelSerializer):
    model_name = serializers.CharField(source="model.name", read_only=True)

    class Meta:
        model = ProductUnit
        fields = ["id", "model", "model_name", "serial_no", "mfg_date", "status", "created_at"]

    def validate_serial_no(self, value):
        org = self.context["request"].user.organization
        qs = ProductUnit.objects.filter(organization=org, serial_no__iexact=value.strip())
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("This serial number is already registered in your organization.")
        return value.strip()
