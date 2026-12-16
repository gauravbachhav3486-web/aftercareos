from rest_framework.routers import DefaultRouter
from .views import RegistrationViewSet, WarrantyPolicyViewSet

router = DefaultRouter()
router.register("warranty-policies", WarrantyPolicyViewSet, basename="warranty-policy")
router.register("registrations", RegistrationViewSet, basename="registration")
urlpatterns = router.urls
