from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import HelpArticleViewSet, HelpProgressViewSet

router = DefaultRouter()
router.register("help/articles", HelpArticleViewSet, basename="help-article")
router.register("help/progress", HelpProgressViewSet, basename="help-progress")

urlpatterns = [path("", include(router.urls))]
