from rest_framework import serializers

from .models import Invitation, Organization, User


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ["id", "name", "industry", "gstin", "contact_email", "phone", "address", "subscription_status", "created_at"]
        read_only_fields = ["id", "subscription_status", "created_at"]


class UserSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source="organization.name", read_only=True, default="")

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "phone", "role", "organization", "organization_name", "is_active"]
        read_only_fields = ["id", "organization"]


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["first_name", "last_name", "phone"]


class RegisterOrgSerializer(serializers.Serializer):
    org_name = serializers.CharField(max_length=200)
    industry = serializers.CharField(max_length=40, default="water_purifier")
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True)
    first_name = serializers.CharField(max_length=100, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value.lower()


class InvitationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invitation
        fields = ["id", "email", "role", "token", "accepted_at", "created_at"]
        read_only_fields = ["id", "token", "accepted_at", "created_at"]
