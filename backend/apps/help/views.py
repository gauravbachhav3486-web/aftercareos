from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import User
from apps.accounts.permissions import IsOrgAdmin, IsSuperAdmin
from apps.audit.models import log_action
from .models import HelpArticle, HelpProgress
from .serializers import HelpArticleSerializer, HelpProgressSerializer


class HelpArticleViewSet(viewsets.ModelViewSet):
    """Read: any authenticated user (published, role-filtered). Write: org admins and super admins."""

    serializer_class = HelpArticleSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "slug"

    def get_queryset(self):
        qs = HelpArticle.objects.all()
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            if self.request.user.role not in (User.ROLE_ORG_OWNER, User.ROLE_ORG_ADMIN, User.ROLE_SUPER_ADMIN):
                qs = qs.filter(published=True)
            return qs
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), (IsOrgAdmin | IsSuperAdmin)()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        article = serializer.save(updated_by=self.request.user)
        log_action(self.request.user.organization, self.request.user, "help.article_created", "help_article", article.id, slug=article.slug)

    def perform_update(self, serializer):
        article = serializer.save(updated_by=self.request.user)
        log_action(self.request.user.organization, self.request.user, "help.article_updated", "help_article", article.id, slug=article.slug)

    def perform_destroy(self, instance):
        log_action(self.request.user.organization, self.request.user, "help.article_deleted", "help_article", instance.id, slug=instance.slug)
        instance.delete()


class HelpProgressViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def _get(self, user):
        obj, _ = HelpProgress.objects.get_or_create(user=user)
        return obj

    @action(detail=False, methods=["get"])
    def me(self, request):
        return Response(HelpProgressSerializer(self._get(request.user)).data)

    @action(detail=False, methods=["post"])
    def complete(self, request):
        obj = self._get(request.user)
        obj.onboarding_completed = True
        obj.onboarding_step = 6
        obj.onboarding_completed_at = timezone.now()
        obj.save()
        return Response(HelpProgressSerializer(obj).data)

    @action(detail=False, methods=["post"])
    def reset(self, request):
        obj = self._get(request.user)
        obj.onboarding_completed = False
        obj.onboarding_step = 0
        obj.onboarding_completed_at = None
        obj.save()
        return Response(HelpProgressSerializer(obj).data)

    @action(detail=False, methods=["post"])
    def step(self, request):
        obj = self._get(request.user)
        try:
            step = int(request.data.get("step", 0))
        except (TypeError, ValueError):
            return Response({"error": "step must be a number."}, status=400)
        obj.onboarding_step = max(0, min(6, step))
        obj.save(update_fields=["onboarding_step", "updated_at"])
        return Response(HelpProgressSerializer(obj).data)
