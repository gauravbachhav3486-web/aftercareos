from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve
from django.contrib import admin
from django.urls import include, path, re_path

from config.spa import SpaView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/", include("apps.catalog.urls")),
    path("api/", include("apps.warranty.urls")),
    path("api/", include("apps.service.urls")),
    path("api/", include("apps.claims.urls")),
    path("api/", include("apps.network.urls")),
    path("api/", include("apps.notifications.urls")),
    path("api/", include("apps.billing.urls")),
    path("api/", include("apps.analytics.urls")),
    path("api/", include("apps.audit.urls")),
    path("api/public/", include("apps.publicapi.urls")),
    path("api/public/pay/", include("apps.payments.public_urls")),
    path("api/", include("apps.help.urls")),
    path("api/payments/", include("apps.payments.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
else:
    urlpatterns += [re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})]

# Serve the built React SPA (frontend/dist) from the same origin as the API.
urlpatterns += [
    re_path(r"^(?P<path>(?!api/|admin/|media/|static/).*)$", SpaView.as_view(), name="spa"),
]
