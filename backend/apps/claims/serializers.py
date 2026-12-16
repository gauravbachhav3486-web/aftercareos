from rest_framework import serializers
from .models import Claim, ClaimEvent


class ClaimEventSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.email", read_only=True, default="")

    class Meta:
        model = ClaimEvent
        fields = ["id", "from_decision", "to_decision", "note", "actor_name", "created_at"]


class ClaimSerializer(serializers.ModelSerializer):
    events = ClaimEventSerializer(many=True, read_only=True)
    request_ref = serializers.CharField(source="request.ref_no", read_only=True)
    serial_no = serializers.CharField(source="request.product_unit.serial_no", read_only=True)
    customer_name = serializers.CharField(source="request.customer.name", read_only=True)
    decided_by_name = serializers.CharField(source="decided_by.email", read_only=True, default="")

    class Meta:
        model = Claim
        fields = ["id", "ref_no", "request", "request_ref", "serial_no", "customer_name", "description",
                  "decision", "decision_type", "reason", "decided_by", "decided_by_name", "decided_at",
                  "events", "created_at"]
        read_only_fields = ["ref_no", "decision", "decided_by", "decided_at"]
