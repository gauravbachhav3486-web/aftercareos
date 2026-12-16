from django.urls import path
from . import views

urlpatterns = [
    path("lookup/<str:serial>/", views.lookup),
    path("service-requests/", views.public_service_request),
    path("service-requests/<str:ref>/", views.track_request),
]
