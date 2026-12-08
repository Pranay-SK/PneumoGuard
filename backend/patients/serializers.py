
from rest_framework import serializers

from .models import Patient, ClinicalAssessment, XRayImage
#from .models import XRayPrediction

from rest_framework import serializers
from predictions.models import XRayPrediction
from .models import XRayImage

class PatientSerializer(serializers.ModelSerializer):
    patient_id = serializers.CharField(read_only=True)
    doctor = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Patient
        fields = "__all__"
        read_only_fields = ("patient_id", "doctor")


class ClinicalAssessmentSerializer(serializers.ModelSerializer):
    age_65_plus = serializers.ReadOnlyField()
    curb65_score = serializers.ReadOnlyField()

    oxygen_saturation = serializers.FloatField(
        required=False,
        allow_null=True,
        min_value=0,
        max_value=100,
    )
    ed_acuity = serializers.FloatField(
    required=False,
    allow_null=True
    )

    confirmed_diagnosis = serializers.ReadOnlyField()
    diagnosis_notes = serializers.ReadOnlyField()
    diagnosed_by = serializers.ReadOnlyField()
    diagnosis_confirmed_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = ClinicalAssessment
        fields = "__all__"
        read_only_fields = [
            "age_65_plus",
            "curb65_score",
            "confirmed_diagnosis",
            "diagnosis_notes",
            "diagnosed_by",
            "diagnosis_confirmed_at",
            "created_at",
        ]


class XRayImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = XRayImage
        fields = "__all__"



class PatientXRayHistorySerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    prediction = serializers.SerializerMethodField()

    class Meta:
        model = XRayImage
        fields = [
            "id",
            "patient",
            "image_url",
            "uploaded_at",
            "prediction",
        ]

    def get_image_url(self, obj):
        return f"/api/xray-images/{obj.id}/image/"

    def get_prediction(self, obj):
        prediction = obj.predictions.order_by("-created_at").first()

        if not prediction:
            return None

        return {
            "id": prediction.id,
            "predicted_class": prediction.predicted_class,
            "confidence": prediction.confidence,
            "normal_probability": prediction.normal_probability,
            "bacterial_probability": prediction.bacterial_probability,
            "viral_probability": prediction.viral_probability,
            "heatmap_url": (
                f"/api/predictions/{prediction.id}/gradcam/"
                if prediction.heatmap
                else None
            ),
            "created_at": prediction.created_at,
        }






class DiagnosisConfirmationSerializer(serializers.ModelSerializer):
    confirmed_diagnosis = serializers.ChoiceField(
        choices=[
            ("NORMAL", "Normal"),
            ("BACTERIAL", "Bacterial pneumonia"),
            ("VIRAL", "Viral pneumonia"),
            ("OTHER", "Other diagnosis"),
        ]
    )

    diagnosis_notes = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    xray_image_id = serializers.IntegerField(
        required=True,
        min_value=1,
        write_only=True,
    )

    xray_prediction_id = serializers.IntegerField(
        required=True,
        min_value=1,
        write_only=True,
    )

    class Meta:
        model = ClinicalAssessment
        fields = [
            "confirmed_diagnosis",
            "diagnosis_notes",
            "xray_image_id",
            "xray_prediction_id",
        ]
