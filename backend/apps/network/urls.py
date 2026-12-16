from rest_framework.routers import DefaultRouter
from .views import (AssignmentViewSet, DealerViewSet, RepairNoteViewSet, RepairViewSet,
                    ServiceCentreViewSet, TechnicianViewSet)

router = DefaultRouter()
router.register("dealers", DealerViewSet, basename="dealer")
router.register("service-centres", ServiceCentreViewSet, basename="service-centre")
router.register("technicians", TechnicianViewSet, basename="technician")
router.register("assignments", AssignmentViewSet, basename="assignment")
router.register("repair-notes", RepairNoteViewSet, basename="repair-note")
router.register("repairs", RepairViewSet, basename="repair")
urlpatterns = router.urls
