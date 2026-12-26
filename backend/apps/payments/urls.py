from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("payment-accounts", views.PaymentAccountViewSet, basename="payment-account")
router.register("payment-requests", views.PaymentRequestViewSet, basename="payment-request")
router.register("transactions", views.PaymentTransactionViewSet, basename="payment-transaction")
router.register("audit-events", views.PaymentAuditEventViewSet, basename="payment-audit-event")
router.register("verification-events", views.PaymentVerificationEventViewSet, basename="payment-verification-event")

urlpatterns = router.urls + [
    path("reconcile/", views.reconcile),
    path("webhooks/<str:provider>/", views.webhook),
]
