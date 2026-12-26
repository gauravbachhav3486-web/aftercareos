from django.urls import path
from . import views

urlpatterns = [
    path("<str:reference>/", views.public_payment_request),
]
