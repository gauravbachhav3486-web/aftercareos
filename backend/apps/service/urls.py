from rest_framework.routers import DefaultRouter
from .views import AttachmentViewSet, CustomerViewSet, ServiceRequestViewSet

router = DefaultRouter()
router.register("customers", CustomerViewSet, basename="customer")
router.register("service-requests", ServiceRequestViewSet, basename="service-request")
router.register("attachments", AttachmentViewSet, basename="attachment")
urlpatterns = router.urls
