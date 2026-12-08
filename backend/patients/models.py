from django.db import models
import hashlib

class Patient(models.Model):
    GENDER_CHOICES = [
        ("M", "Male"),
        ("F", "Female"),
        ("O", "Other"),
    ]

    patient_id = models.CharField(
        max_length=20,
        unique=True,
        db_index=True
    )

    doctor = models.ForeignKey(
    "doctors.Doctor",
    on_delete=models.PROTECT,
    related_name="patients",
    null=True,
    blank=True
)

    name = models.CharField(max_length=100)

    age = models.PositiveIntegerField()

    gender = models.CharField(
        max_length=1,
        choices=GENDER_CHOICES
    )

    phone = models.CharField(
        max_length=15,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.patient_id} - {self.name}"


class ClinicalAssessment(models.Model):
    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="clinical_assessments"
    )
        # Exact X-ray and AI prediction reviewed for this assessment.
    report_xray = models.ForeignKey(
        "patients.XRayImage",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="report_assessments",
    )

    report_xray_prediction = models.ForeignKey(
        "predictions.XRayPrediction",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="report_assessments",
    )

    # Symptoms
    cough = models.BooleanField(default=False)
    fever = models.BooleanField(default=False)
    dyspnea = models.BooleanField(default=False)
    chest_pain = models.BooleanField(default=False)
    sputum = models.BooleanField(default=False)
    confusion = models.BooleanField(default=False)

    # Vital signs
    temperature = models.FloatField(null=True, blank=True)
    heart_rate = models.PositiveIntegerField(null=True, blank=True)
    respiratory_rate = models.PositiveIntegerField(null=True, blank=True)
    systolic_bp = models.PositiveIntegerField(null=True, blank=True)
    diastolic_bp = models.PositiveIntegerField(null=True, blank=True)
    oxygen_saturation = models.FloatField(null=True, blank=True)
    ed_acuity = models.FloatField(
    null=True,
    blank=True,
    help_text="Optional emergency department triage acuity."
    )

    # CURB-65
    urea = models.FloatField(null=True, blank=True)
    age_65_plus = models.BooleanField(default=False)
    curb65_score = models.PositiveIntegerField(null=True, blank=True)

    # Additional information
    medical_history = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    
    # Doctor-confirmed diagnosis
    DIAGNOSIS_CHOICES = [
        ("PENDING", "Pending confirmation"),
        ("NORMAL", "Normal"),
        ("BACTERIAL", "Bacterial pneumonia"),
        ("VIRAL", "Viral pneumonia"),
        ("OTHER", "Other diagnosis"),
    ]

    confirmed_diagnosis = models.CharField(
        max_length=20,
        choices=DIAGNOSIS_CHOICES,
        default="PENDING"
    )

    diagnosis_notes = models.TextField(
        blank=True
    )

    diagnosed_by = models.CharField(
        max_length=100,
        blank=True
    )

    diagnosis_confirmed_at = models.DateTimeField(
        null=True,
        blank=True
    )


    def calculate_curb65(self):
        """
        Calculate CURB-65 score.

        C = Confusion
        U = Urea > 7 mmol/L
        R = Respiratory rate >= 30/min
        B = Systolic BP < 90 mmHg or Diastolic BP <= 60 mmHg
        65 = Age >= 65 years
        """

        score = 0

        # C — Confusion
        if self.confusion:
            score += 1

        # U — Urea
        if self.urea is not None and self.urea > 7:
            score += 1

        # R — Respiratory rate
        if (
            self.respiratory_rate is not None
            and self.respiratory_rate >= 30
        ):
            score += 1

        # B — Blood pressure
        if (
            self.systolic_bp is not None
            and self.systolic_bp < 90
        ) or (
            self.diastolic_bp is not None
            and self.diastolic_bp <= 60
        ):
            score += 1

        # 65 — Age
        if self.patient.age >= 65:
            score += 1

        return score

    def save(self, *args, **kwargs):
        self.age_65_plus = self.patient.age >= 65
        self.curb65_score = self.calculate_curb65()

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Assessment - {self.patient.patient_id}"


class XRayImage(models.Model):
    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="xray_images"
    )

    image = models.ImageField(
        upload_to="xray/"
    )

    uploaded_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"X-Ray - {self.patient.patient_id}"

class XRayImageBlob(models.Model):
    xray_image = models.OneToOneField(
        XRayImage,
        on_delete=models.CASCADE,
        related_name="blob_storage"
    )

    original_image = models.BinaryField()
    optimized_image = models.BinaryField(
        null=True,
        blank=True
    )

    image_format = models.CharField(
        max_length=20,
        blank=True
    )

    original_width = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    original_height = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    checksum_sha256 = models.CharField(
        max_length=64,
        db_index=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"X-ray BLOB - {self.xray_image_id}"