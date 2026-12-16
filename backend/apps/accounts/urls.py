from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

router = DefaultRouter()
router.register("organizations", views.OrganizationViewSet, basename="organization")
router.register("users", views.UserViewSet, basename="user")
router.register("invitations", views.InvitationViewSet, basename="invitation")
router.register("platform-organizations", views.PlatformOrganizationViewSet, basename="platform-organization")
router.register("platform-users", views.PlatformUserViewSet, basename="platform-user")

urlpatterns = [
    path("register-org/", views.register_org),
    path("login/", TokenObtainPairView.as_view()),
    path("refresh/", TokenRefreshView.as_view()),
    path("me/", views.me),
    path("profile/", views.profile),
    path("change-password/", views.change_password),
    path("password-reset/", views.password_reset_request),
    path("invitations/<str:token>/accept/", views.accept_invitation),
    path("", include(router.urls)),
]
