import secrets

from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Invitation, Organization, User
from .permissions import IsOrgAdmin, IsSuperAdmin, TenantScopedMixin
from .serializers import InvitationSerializer, OrganizationSerializer, RegisterOrgSerializer, UserSerializer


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
    return Response({"user": UserSerializer(user).data, "organization": OrganizationSerializer(org).data, **tokens_for(user)}, status=201)


@api_view(["GET"])
def me(request):
    return Response(UserSerializer(request.user).data)


class OrganizationViewSet(TenantScopedMixin, viewsets.ModelViewSet):
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        qs = Organization.objects.all()
        if self.request.user.role == User.ROLE_SUPER_ADMIN:
            return qs
        return qs.filter(id=self.request.user.organization_id)

    @action(detail=False, methods=["get"])
    def current(self, request):
        org = request.user.organization
        if not org:
            return Response({"error": "No organization"}, status=404)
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
    inv.accepted_at = __import__("django.utils.timezone", fromlist=["now"]).now()
    inv.save(update_fields=["accepted_at"])
    return Response({"user": UserSerializer(user).data, **tokens_for(user)}, status=201)


class PlatformOrganizationViewSet(viewsets.ModelViewSet):
    queryset = Organization.objects.all()
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated, IsSuperAdmin]
