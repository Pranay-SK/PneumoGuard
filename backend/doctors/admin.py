
from django.contrib import admin

from .models import Doctor, Clinic, VerificationDocument


@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):

    list_display = (
        "full_name",
        "email",
        "doctor_unique_id",
        "medical_registration_number",
        "status",
        "is_activated",
        "created_at",
    )

    list_filter = (
        "status",
        "is_activated",
    )

    search_fields = (
        "full_name",
        "email",
        "doctor_unique_id",
        "medical_registration_number",
    )

    readonly_fields = (
        "doctor_unique_id",
        "created_at",
        "updated_at",
    )


@admin.register(Clinic)
class ClinicAdmin(admin.ModelAdmin):

    list_display = (
        "clinic_name",
        "doctor",
        "license_number",
        "created_at",
    )

    search_fields = (
        "clinic_name",
        "license_number",
    )


@admin.register(VerificationDocument)
class VerificationDocumentAdmin(admin.ModelAdmin):

    list_display = (
        "doctor",
        "document_type",
        "uploaded_at",
    )

    list_filter = (
        "document_type",
    )
