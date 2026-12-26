from django.conf import settings
from django.db import models


class HelpArticle(models.Model):
    """Admin-managed documentation article. Built-in articles live in code; these are overrides/additions."""

    CATEGORIES = [
        ("overview", "Overview"),
        ("getting_started", "Getting Started"),
        ("dashboards", "Dashboard Guide"),
        ("features", "Feature Documentation"),
        ("roles", "Role-Based Guides"),
        ("workflows", "Complete Workflow"),
        ("faq", "Frequently Asked Questions"),
        ("troubleshooting", "Troubleshooting"),
        ("support", "Contact / Support"),
        ("payments", "Payments & Audit"),
        ("reports", "Reports & Analytics"),
        ("settings_security", "Settings & Security"),
        ("account", "Account Management"),
    ]
    slug = models.SlugField(max_length=120, unique=True)
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=30, choices=CATEGORIES, default="features")
    summary = models.CharField(max_length=300, blank=True)
    body = models.TextField(help_text="Markdown-style text. Headings start with ##, bullets with - .")
    roles = models.JSONField(default=list, blank=True, help_text="Empty = visible to all roles.")
    published = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=100)
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="help_articles")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title


class HelpProgress(models.Model):
    """Per-user onboarding completion and help preferences."""

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="help_progress")
    onboarding_completed = models.BooleanField(default=False)
    onboarding_step = models.PositiveSmallIntegerField(default=0)
    onboarding_completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"HelpProgress({self.user_id})"
