from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import IsOrgAdmin
from .models import Invoice, Plan, Subscription
from .serializers import InvoiceSerializer, PlanSerializer, SubscriptionSerializer


class PlanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Plan.objects.all()
    serializer_class = PlanSerializer
    permission_classes = [IsAuthenticated]


class SubscriptionViewSet(viewsets.ModelViewSet):
    serializer_class = SubscriptionSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return Subscription.objects.filter(organization_id=self.request.user.organization_id)

    @action(detail=False, methods=["post"])
    def change_plan(self, request):
        plan = Plan.objects.get(pk=request.data.get("plan"))
        sub, _ = Subscription.objects.update_or_create(
            organization=request.user.organization,
            defaults={"plan": plan, "billing_cycle": request.data.get("billing_cycle", "monthly"), "status": "active"},
        )
        return Response(SubscriptionSerializer(sub).data)


class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated, IsOrgAdmin]

    def get_queryset(self):
        return Invoice.objects.filter(organization_id=self.request.user.organization_id)

    @action(detail=True, methods=["post"])
    def simulate_payment(self, request, pk=None):
        inv = self.get_object()
        inv.status = "paid"
        inv.paid_at = timezone.now()
        inv.is_simulated = True
        inv.save()
        return Response(InvoiceSerializer(inv).data)
