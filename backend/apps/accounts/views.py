import secrets

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from apps.audit.models import log_action
from .models import Invitation, Organization, User
from .permissions import IsOrgAdmin, IsSuperAdmin, TenantScopedMixin
from .serializers import (InvitationSerializer, OrganizationSerializer, ProfileSerializer,
                          RegisterOrgSerializer, UserSerializer)


def tokens_for(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


@api_view(["POST"])
@permission_classes([AllowAny])
def register_org(request):
    s = RegisterOrgSerializer(data=request.data)
    s.is_valid(raise_exception=True)
    data = s.validated_data
    with transaction.atomic():
        org = Organization.objects.create(
            name=data["org_name"], industry=data["industry"], contact_email=data["email"], phone=data.get("phone", "")
        )
        user = User.objects.create_user(
            username=data["email"], email=data["email"], password=data["password"],
            first_name=data.get("first_name", ""), phone=data.get("phone", ""),
            role=User.ROLE_ORG_OWNER, organization=org,
        )
    log_action(org, user, "organization.registered", "organization", org.id)
    return Response({"user": UserSerializer(user).data, "organization": OrganizationSerializer(org).data, **tokens_for(user)}, status=201)


@api_view(["GET"])
def me(request):
    return Response(UserSerializer(request.user).data)


@api_view(["GET", "PATCH"])
def profile(request):
    u = request.user
    if request.method == "PATCH":
        s = ProfileSerializer(u, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
    return Response(UserSerializer(u).data)


@api_view(["POST"])
def change_password(request):
    u = request.user
    old = request.data.get("old_password", "")
    new = request.data.get("new_password", "")
    if not u.check_password(old):
        return Response({"error": "Current password is incorrect."}, status=400)
    try:
        validate_password(new, u)
    except DjangoValidationError as e:
        return Response({"error": " ".join(e.messages)}, status=400)
    u.set_password(new)
    u.save()
    return Response({"ok": True})


@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_request(request):
    """Password reset architecture: generates a one-time token. Email delivery is a future integration."""
    email = (request.data.get("email") or "").strip().lower()
    user = User.objects.filter(email__iexact=email).first()
    if user:
        token = secrets.token_urlsafe(32)
        if user.organization:
            Invitation.objects.create(organization=user.organization, email=user.email, role=user.role, token=token)
    return Response({"ok": True, "message": "If the account exists, a reset link has been generated."})


class OrganizationViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        qs = Organization.objects.all()
        if self.request.user.role == User.ROLE_SUPER_ADMIN:
            return qs
        return qs.filter(id=self.request.user.organization_id)

    @action(detail=False, methods=["get", "patch", "put"])
    def current(self, request):
        org = request.user.organization
        if not org:
            return Response({"error": "No organization"}, status=404)
        if request.method in ("PATCH", "PUT"):
            s = OrganizationSerializer(org, data=request.data, partial=(request.method == "PATCH"))
            s.is_valid(raise_exception=True)
            s.save()
            log_action(org, request.user, "organization.updated", "organization", org.id)
            return Response(s.data)
        return Response(OrganizationSerializer(org).data)


class UserViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        qs = User.objects.select_related("organization").all()
        if self.request.user.role == User.ROLE_SUPER_ADMIN:
            return qs
        return qs.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)

    @action(detail=True, methods=["post"])
    def toggle_active(self, request, pk=None):
        user = self.get_object()
        if user.id == request.user.id:
            return Response({"error": "You cannot deactivate your own account."}, status=400)
        user.is_active = not user.is_active
        user.save(update_fields=["is_active"])
        log_action(request.user.organization, request.user, "user.toggled", "user", user.id, active=user.is_active)
        return Response(UserSerializer(user).data)


class InvitationViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    serializer_class = InvitationSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return Invitation.objects.filter(organization_id=self.request.user.organization_id)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization, token=secrets.token_urlsafe(24), invited_by=self.request.user)


@api_view(["POST"])
@permission_classes([AllowAny])
def accept_invitation(request, token):
    try:
        inv = Invitation.objects.select_related("organization").get(token=token, accepted_at__isnull=True)
    except Invitation.DoesNotExist:
        return Response({"error": "Invalid or already used invitation."}, status=400)
    password = request.data.get("password", "")
    if len(password) < 8:
        return Response({"error": "Password must be at least 8 characters."}, status=400)
    if User.objects.filter(email__iexact=inv.email).exists():
        return Response({"error": "An account with this email already exists."}, status=400)
    user = User.objects.create_user(username=inv.email, email=inv.email, password=password, role=inv.role, organization=inv.organization)
    inv.accepted_at = timezone.now()
    inv.save(update_fields=["accepted_at"])
    return Response({"user": UserSerializer(user).data, **tokens_for(user)}, status=201)


class PlatformOrganizationViewSet(viewsets.ModelViewSet):
    queryset = Organization.objects.all().order_by("name")
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    @action(detail=True, methods=["post"])
    def set_subscription_status(self, request, pk=None):
        org = self.get_object()
        status_value = request.data.get("subscription_status", "")
        if status_value not in ("trialing", "active", "suspended", "cancelled"):
            return Response({"error": "Invalid subscription status."}, status=400)
        org.subscription_status = status_value
        org.save(update_fields=["subscription_status"])
        log_action(org, request.user, "organization.status", "organization", org.id, status=status_value)
        return Response(OrganizationSerializer(org).data)


class PlatformUserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.select_related("organization").exclude(role=User.ROLE_SUPER_ADMIN).order_by("email")
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    @action(detail=True, methods=["post"])
    def toggle_active(self, request, pk=None):
        user = self.get_object()
        user.is_active = not user.is_active
        user.save(update_fields=["is_active"])
        log_action(user.organization, request.user, "platform.user.toggled", "user", user.id, active=user.is_active)
        return Response(UserSerializer(user).data)
