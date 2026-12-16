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
    attachments = serializers.SerializerMethodField()
    assigned_technician = serializers.SerializerMethodField()
    assigned_centre = serializers.SerializerMethodField()

    class Meta:
        model = ServiceRequest
        fields = ["id", "ref_no", "product_unit", "serial_no", "customer", "customer_name", "dealer",
                  "category", "description", "preferred_contact", "status", "events", "attachments",
                  "assigned_technician", "assigned_centre", "created_at", "closed_at"]
        read_only_fields = ["ref_no", "status", "closed_at"]
        extra_kwargs = {"customer": {"required": False}, "product_unit": {"required": True}}

    def get_attachments(self, obj):
        return [{"id": a.id, "file": a.file.url if a.file else "", "mime_type": a.mime_type, "size": a.size,
                 "created_at": a.created_at} for a in obj.attachments.all()]

    def get_assigned_technician(self, obj):
        a = obj.assignments.select_related("technician").order_by("-id").first()
        return a.technician.name if a and a.technician else ""

    def get_assigned_centre(self, obj):
        a = obj.assignments.select_related("service_centre").order_by("-id").first()
        return a.service_centre.name if a and a.service_centre else ""


class AttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attachment
        fields = ["id", "request", "file", "mime_type", "size", "created_at"]
        read_only_fields = ["mime_type", "size"]
