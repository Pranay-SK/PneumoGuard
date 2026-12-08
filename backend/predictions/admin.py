from django.contrib import admin
from .models import (
    ClinicalPrediction,
    XRayPrediction,
    FinalPrediction,
)


@admin.register(ClinicalPrediction)
class ClinicalPredictionAdmin(admin.ModelAdmin):
    list_display = (
        "patient",
        "severity_score",
        "severity_level",
        "created_at",
    )

    list_filter = (
        "severity_level",
        "created_at",
    )

    search_fields = (
        "patient__patient_id",
        "patient__name",
    )


@admin.register(XRayPrediction)
class XRayPredictionAdmin(admin.ModelAdmin):
    list_display = (
        "patient",
        "predicted_class",
        "confidence",
        "created_at",
    )

    list_filter = (
        "predicted_class",
        "created_at",
    )

    search_fields = (
        "patient__patient_id",
        "patient__name",
    )


@admin.register(FinalPrediction)
class FinalPredictionAdmin(admin.ModelAdmin):
    list_display = (
        "patient",
        "risk_level",
        "pneumonia_status",
        "created_at",
    )

    list_filter = (
        "risk_level",
        "pneumonia_status",
        "created_at",
    )

    search_fields = (
        "patient__patient_id",
        "patient__name",
    )