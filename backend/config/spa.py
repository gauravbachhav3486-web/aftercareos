"""Serve the built React SPA from Django so one origin serves both UI and API."""
from pathlib import Path

from django.conf import settings
from django.http import FileResponse, Http404, HttpResponse
from django.views import View
from django.views.decorators.clickjacking import xframe_options_exempt
from django.utils.decorators import method_decorator

FRONTEND_DIST = Path(settings.BASE_DIR).parent / "frontend" / "dist"


@method_decorator(xframe_options_exempt, name="dispatch")
class SpaView(View):
    http_method_names = ["get", "head"]

    def get(self, request, *args, **kwargs):
        path = kwargs.get("path", "") or ""
        candidate = (FRONTEND_DIST / path).resolve()
        try:
            candidate.relative_to(FRONTEND_DIST.resolve())
        except ValueError:
            raise Http404()
        if path and candidate.is_file():
            content_type = None
            return FileResponse(open(candidate, "rb"), content_type=content_type)
        index = FRONTEND_DIST / "index.html"
        if not index.is_file():
            return HttpResponse(
                "Frontend build not found. Run `npm run build` in frontend/.",
                status=503,
                content_type="text/plain",
            )
        return HttpResponse(index.read_text(), content_type="text/html")
