from django.urls import path
from . import views

urlpatterns = [
    path("analytics/overview/", views.overview),
    path("analytics/export/", views.export_csv),
]
