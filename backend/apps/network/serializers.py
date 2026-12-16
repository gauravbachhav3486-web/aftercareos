from rest_framework import serializers
from .models import Assignment, Dealer, Repair, RepairNote, RepairPart, ServiceCentre, Technician


class DealerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dealer
        fields = ["id", "name", "contact", "phone", "territory", "verification_status", "created_at"]


class ServiceCentreSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceCentre
        fields = ["id", "name", "address", "phone", "service_regions", "capacity_per_day", "verification_status", "created_at"]


class TechnicianSerializer(serializers.ModelSerializer):
    service_centre_name = serializers.CharField(source="service_centre.name", read_only=True, default="")

    class Meta:
        model = Technician
        fields = ["id", "name", "phone", "skills", "service_centre", "service_centre_name", "is_active"]


class AssignmentSerializer(serializers.ModelSerializer):
    technician_name = serializers.CharField(source="technician.name", read_only=True, default="")
    service_centre_name = serializers.CharField(source="service_centre.name", read_only=True, default="")
    request_ref = serializers.CharField(source="request.ref_no", read_only=True)

    class Meta:
        model = Assignment
        fields = ["id", "request", "request_ref", "service_centre", "service_centre_name", "technician", "technician_name", "assigned_at"]


class RepairNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepairNote
        fields = ["id", "request", "technician", "note", "created_at"]


class RepairPartSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepairPart
        fields = ["id", "name", "quantity", "cost"]


class RepairSerializer(serializers.ModelSerializer):
    parts = RepairPartSerializer(many=True, required=False)
    technician_name = serializers.CharField(source="technician.name", read_only=True, default="")
    request_ref = serializers.CharField(source="request.ref_no", read_only=True)
    serial_no = serializers.CharField(source="request.product_unit.serial_no", read_only=True)
    customer_name = serializers.CharField(source="request.customer.name", read_only=True)

    class Meta:
        model = Repair
        fields = ["id", "ref_no", "request", "request_ref", "serial_no", "customer_name", "technician", "technician_name",
                  "diagnosis", "repair_notes", "replacement_details", "status", "parts", "started_at", "completed_at",
                  "customer_confirmed_at", "created_at", "updated_at"]
        read_only_fields = ["ref_no", "started_at", "completed_at", "customer_confirmed_at"]

    def create(self, validated_data):
        parts = validated_data.pop("parts", [])
        repair = Repair.objects.create(**validated_data)
        for p in parts:
            RepairPart.objects.create(repair=repair, **p)
        return repair

    def update(self, instance, validated_data):
        parts = validated_data.pop("parts", None)
        for k, v in validated_data.items():
            setattr(instance, k, v)
        instance.save()
        if parts is not None:
            instance.parts.all().delete()
            for p in parts:
                RepairPart.objects.create(repair=instance, **p)
        return instance
