
from rest_framework import serializers

from .models import (
    ClinicalPrediction,
    XRayPrediction,
    FinalPrediction,
)


class ClinicalPredictionSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(
        source="patient.name",
        read_only=True
    )

    patient_code = serializers.CharField(
        source="patient.patient_id",
        read_only=True
    )

    class Meta:
        model = ClinicalPrediction
        fields = "__all__"
        read_only_fields = (
            "patient_name",
            "patient_code",
        )


class XRayPredictionSerializer(serializers.ModelSerializer):
    class Meta:
        model = XRayPrediction
        fields = "__all__"


class FinalPredictionSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinalPrediction
        fields = "__all__"
