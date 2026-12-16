from rest_framework import serializers
from .models import Assignment, Dealer, RepairNote, ServiceCentre, Technician


class DealerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dealer
        fields = ["id", "name", "contact", "territory", "verification_status", "created_at"]


class ServiceCentreSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceCentre
        fields = ["id", "name", "address", "service_regions", "capacity_per_day", "verification_status", "created_at"]


class TechnicianSerializer(serializers.ModelSerializer):
    class Meta:
        model = Technician
        fields = ["id", "name", "skills", "service_centre", "is_active"]


class AssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assignment
        fields = ["id", "request", "service_centre", "technician", "assigned_at"]


class RepairNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepairNote
        fields = ["id", "request", "technician", "note", "created_at"]
