from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Organization, User


class HelpCenterTests(TestCase):
    def setUp(self):
        self.org = Organization.objects.create(name="Help Test Org", industry="solar")
        self.admin = User.objects.create_user(username="ha@x.com", email="ha@x.com", password="Passw0rd!23", role="org_admin", organization=self.org)
        self.customer = User.objects.create_user(username="hc@x.com", email="hc@x.com", password="Passw0rd!23", role="customer", organization=self.org)
        self.client = APIClient()

    def test_article_create_requires_admin(self):
        self.client.force_authenticate(self.customer)
        r = self.client.post("/api/help/articles/", {"slug": "x", "title": "X", "category": "features", "body": "b"}, format="json")
        self.assertEqual(r.status_code, 403)

    def test_admin_can_create_and_customer_reads_published_only(self):
        self.client.force_authenticate(self.admin)
        r = self.client.post("/api/help/articles/", {"slug": "custom-1", "title": "Custom", "category": "features", "body": "hello", "published": True}, format="json")
        self.assertEqual(r.status_code, 201)
        r = self.client.post("/api/help/articles/", {"slug": "draft-1", "title": "Draft", "category": "features", "body": "hello", "published": False}, format="json")
        self.assertEqual(r.status_code, 201)
        self.client.force_authenticate(self.customer)
        r = self.client.get("/api/help/articles/")
        slugs = [a["slug"] for a in r.data["results"]]
        self.assertIn("custom-1", slugs)
        self.assertNotIn("draft-1", slugs)

    def test_progress_persists(self):
        self.client.force_authenticate(self.customer)
        r = self.client.get("/api/help/progress/me/")
        self.assertFalse(r.data["onboarding_completed"])
        r = self.client.post("/api/help/progress/step/", {"step": 3}, format="json")
        self.assertEqual(r.data["onboarding_step"], 3)
        r = self.client.post("/api/help/progress/complete/")
        self.assertTrue(r.data["onboarding_completed"])
        r = self.client.get("/api/help/progress/me/")
        self.assertTrue(r.data["onboarding_completed"])
        r = self.client.post("/api/help/progress/reset/")
        self.assertFalse(r.data["onboarding_completed"])

    def test_help_requires_auth(self):
        r = self.client.get("/api/help/articles/")
        self.assertEqual(r.status_code, 401)
