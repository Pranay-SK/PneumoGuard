from django.db import models
from django.db.models import Q
from patients.models import Patient, ClinicalAssessment, XRayImage


class ClinicalPrediction(models.Model):
    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="clinical_predictions"
    )

    clinical_assessment = models.ForeignKey(
        ClinicalAssessment,
        on_delete=models.CASCADE,
        related_name="predictions"
    )

    # Model 1 - XGBoost
    severity_score = models.FloatField(
        help_text="Predicted severity score/probability in percentage"
    )

    severity_level = models.CharField(
        max_length=20
    )

    necessary_action = models.TextField(
        blank=True
    )
     # Explainable AI - Clinical SHAP
    shap_explanation = models.JSONField(
        null=True,
        blank=True,
    )

    ai_explanation = models.TextField(
        blank=True,
        default="",
    )

    explanation_status = models.CharField(
        max_length=20,
        default="PENDING",
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"Clinical Prediction - "
            f"{self.patient.patient_id} - "
            f"{self.severity_score}%"
        )


class XRayPrediction(models.Model):
    CLASS_CHOICES = [
        ("NORMAL", "Normal"),
        ("BACTERIAL", "Bacterial Pneumonia"),
        ("VIRAL", "Viral Pneumonia"),
        ("UNPREDICTED", "Unpredicted"),
    ]

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="xray_predictions"
    )

    xray_image = models.ForeignKey(
        XRayImage,
        on_delete=models.CASCADE,
        related_name="predictions"
    )

    # Model 2 - CNN
    predicted_class = models.CharField(
        max_length=20,
        choices=CLASS_CHOICES
    )

    confidence = models.FloatField(
        help_text="CNN prediction confidence in percentage"
    )

    normal_probability = models.FloatField(
        null=True,
        blank=True
    )

    bacterial_probability = models.FloatField(
        null=True,
        blank=True
    )

    viral_probability = models.FloatField(
        null=True,
        blank=True
    )

    # XAI
    heatmap = models.ImageField(
        upload_to="heatmaps/",
        null=True,
        blank=True
    )
    # Explainable AI - Grad-CAM narrative
    ai_explanation = models.TextField(
        blank=True,
        default="",
    )

    explanation_status = models.CharField(
        max_length=20,
        default="PENDING",
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

 

    def __str__(self):
        return (
            f"X-Ray Prediction - "
            f"{self.patient.patient_id} - "
            f"{self.predicted_class}"
        )


class FinalPrediction(models.Model):
    RISK_CHOICES = [
        ("LOW", "Low"),
        ("MODERATE", "Moderate"),
        ("HIGH", "High"),
    ]

    PNEUMONIA_CHOICES = [
        ("NONE", "No Pneumonia"),
        ("BACTERIAL", "Bacterial Pneumonia"),
        ("VIRAL", "Viral Pneumonia"),
        ("UNPREDICTED", "Unpredicted"),
    ]

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="final_predictions"
    )

    clinical_prediction = models.ForeignKey(
        ClinicalPrediction,
        on_delete=models.CASCADE,
        related_name="final_results"
    )

    xray_prediction = models.ForeignKey(
        XRayPrediction,
        on_delete=models.CASCADE,
        related_name="final_results",
        null=True,
        blank=True
    )

    # Fusion Model
    risk_level = models.CharField(
        max_length=20,
        choices=RISK_CHOICES
    )

    pneumonia_status = models.CharField(
        max_length=20,
        choices=PNEUMONIA_CHOICES
    )

    recommendation = models.TextField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"Final Prediction - "
            f"{self.patient.patient_id} - "
            f"{self.risk_level}"
        )


class XRayPredictionBlob(models.Model):
    prediction = models.OneToOneField(
        XRayPrediction,
        on_delete=models.CASCADE,
        related_name="blob_storage"
    )

    # Existing red-orange-yellow Grad-CAM overlay
    gradcam_overlay = models.BinaryField(
        null=True,
        blank=True
    )

    # New dotted activation-region localization image
    localization_overlay = models.BinaryField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Grad-CAM BLOB - {self.prediction_id}"
