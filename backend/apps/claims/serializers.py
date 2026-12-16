from rest_framework import serializers
from .models import Claim


class ClaimSerializer(serializers.ModelSerializer):
    class Meta:
        model = Claim
        fields = ["id", "ref_no", "request", "decision", "decision_type", "reason", "decided_by", "decided_at", "created_at"]
        read_only_fields = ["ref_no", "decision", "decided_by", "decided_at"]
