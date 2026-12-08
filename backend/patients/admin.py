from django.contrib import admin
from .models import Patient, ClinicalAssessment, XRayImage


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = (
        "patient_id",
        "name",
        "age",
        "gender",
        "phone",
        "created_at",
    )

    search_fields = (
        "patient_id",
        "name",
    )


@admin.register(ClinicalAssessment)
class ClinicalAssessmentAdmin(admin.ModelAdmin):
    list_display = (
        "patient",
        "temperature",
        "heart_rate",
        "respiratory_rate",
        "curb65_score",
        "created_at",
    )

    list_filter = (
        "cough",
        "fever",
        "dyspnea",
        "confusion",
    )




@admin.register(XRayImage)
class XRayImageAdmin(admin.ModelAdmin):
    list_display = (
        "patient",
        "uploaded_at",
    )

    list_filter = (
        "uploaded_at",
    )