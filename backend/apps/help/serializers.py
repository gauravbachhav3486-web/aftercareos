from rest_framework import serializers

from .models import HelpArticle, HelpProgress


class HelpArticleSerializer(serializers.ModelSerializer):
    updated_by_email = serializers.CharField(source="updated_by.email", read_only=True, default="")

    class Meta:
        model = HelpArticle
        fields = ["id", "slug", "title", "category", "summary", "body", "roles", "published", "order",
                  "updated_by_email", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at", "updated_by_email"]

    def validate_slug(self, value):
        if not value.replace("-", "").replace("_", "").isalnum():
            raise serializers.ValidationError("Slug may only contain letters, numbers, hyphens and underscores.")
        return value.lower()

    def validate_roles(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Roles must be a list.")
        allowed = {"super_admin", "org_owner", "org_admin", "service_manager", "dealer", "technician", "customer",
                   "finance_manager", "auditor"}
        bad = [r for r in value if r not in allowed]
        if bad:
            raise serializers.ValidationError(f"Unknown roles: {', '.join(map(str, bad))}")
        return value


class HelpProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = HelpProgress
        fields = ["onboarding_completed", "onboarding_step", "onboarding_completed_at", "updated_at"]
        read_only_fields = ["onboarding_completed_at", "updated_at"]
