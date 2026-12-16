from rest_framework.routers import DefaultRouter
from .views import ProductCategoryViewSet, ProductModelViewSet, ProductUnitViewSet

router = DefaultRouter()
router.register("product-categories", ProductCategoryViewSet, basename="product-category")
router.register("product-models", ProductModelViewSet, basename="product-model")
router.register("product-units", ProductUnitViewSet, basename="product-unit")
urlpatterns = router.urls
