from django.db import models
from django.contrib.auth.models import User


class Doctor(models.Model):

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="doctor_profile"
    )

    doctor_unique_id = models.CharField(
        max_length=180,
        unique=True,
        null=True,
        blank=True
    )

    clerk_user_id = models.CharField(
        max_length=255,
        unique=True,
        null=True,
        blank=True
    )

    patient_sequence = models.PositiveIntegerField(default=0)

    full_name = models.CharField(max_length=150)

    email = models.EmailField(unique=True)

    phone = models.CharField(max_length=15)

    medical_registration_number = models.CharField(
        max_length=100,
        unique=True
    )

    medical_council = models.CharField(max_length=150)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING"
    )

    rejection_reason = models.TextField(
        blank=True,
        null=True
    )

    is_activated = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)


    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)

        if self.status == "APPROVED" and not self.doctor_unique_id:
            from django.db.models import Q

            generated_id = (
                f"PG-DOC-{self.pk:04d}-"
                f"{self.created_at.strftime('%Y%m%d')}-"
                f"{self.pk:05d}"
            )

            updated = Doctor.objects.filter(
                pk=self.pk,
                status="APPROVED",
            ).filter(
                Q(doctor_unique_id__isnull=True) |
                Q(doctor_unique_id="")
            ).update(
                doctor_unique_id=generated_id
            )

            if updated:
                self.doctor_unique_id = generated_id


    def __str__(self):
        return f"{self.full_name} ({self.status})"


class Clinic(models.Model):

    doctor = models.OneToOneField(
        Doctor,
        on_delete=models.CASCADE,
        related_name="clinic"
    )

    clinic_name = models.CharField(max_length=200)

    address = models.TextField()

    license_number = models.CharField(max_length=100)

    clinic_phone = models.CharField(
        max_length=15,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.clinic_name


class VerificationDocument(models.Model):

    DOCUMENT_TYPES = [
        ("DOCTOR_LICENSE", "Doctor Registration Certificate"),
        ("CLINIC_LICENSE", "Clinic License"),
        ("AUTHORIZATION", "Authorization Document"),
    ]

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name="documents"
    )

    document_type = models.CharField(
        max_length=30,
        choices=DOCUMENT_TYPES
    )

    file = models.FileField(
        upload_to="verification_documents/"
    )

    uploaded_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.doctor.full_name} - {self.document_type}"