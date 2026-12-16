from rest_framework.routers import DefaultRouter
from .views import InvoiceViewSet, PlanViewSet, SubscriptionViewSet

router = DefaultRouter()
router.register("plans", PlanViewSet, basename="plan")
router.register("subscription", SubscriptionViewSet, basename="subscription")
router.register("invoices", InvoiceViewSet, basename="invoice")
urlpatterns = router.urls
