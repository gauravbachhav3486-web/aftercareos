from django.urls import path
from . import views

urlpatterns = [
    path("lookup/<str:serial>/", views.lookup),
    path("service-requests/", views.public_service_request),
    path("service-requests/<str:ref>/", views.track_request),
    path("portal/products/", views.my_products),
    path("portal/register-product/", views.register_product),
    path("portal/requests/", views.my_requests),
]
