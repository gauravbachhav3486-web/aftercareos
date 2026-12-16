from rest_framework import serializers
from .models import Attachment, Customer, RequestEvent, ServiceRequest


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ["id", "name", "phone", "email", "address", "created_at"]


class RequestEventSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.email", read_only=True, default="")

    class Meta:
        model = RequestEvent
        fields = ["id", "from_status", "to_status", "note", "actor_name", "created_at"]


class ServiceRequestSerializer(serializers.ModelSerializer):
    serial_no = serializers.CharField(source="product_unit.serial_no", read_only=True)
    customer_name = serializers.CharField(source="customer.name", read_only=True)
    events = RequestEventSerializer(many=True, read_only=True)

    class Meta:
        model = ServiceRequest
        fields = ["id", "ref_no", "product_unit", "serial_no", "customer", "customer_name", "dealer",
                  "category", "description", "preferred_contact", "status", "events", "created_at", "closed_at"]
        read_only_fields = ["ref_no", "status", "closed_at"]


class AttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attachment
        fields = ["id", "request", "file", "mime_type", "size", "created_at"]
        read_only_fields = ["mime_type", "size"]
