
from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Doctor, Clinic


class DoctorRegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=15)

    medical_registration_number = serializers.CharField(max_length=100)
    medical_council = serializers.CharField(max_length=150)

    clinic_name = serializers.CharField(max_length=200)
    clinic_address = serializers.CharField()
    clinic_license_number = serializers.CharField(max_length=100)
    clinic_phone = serializers.CharField(
        max_length=15,
        required=False,
        allow_blank=True
    )

    doctor_license = serializers.FileField()
    clinic_license = serializers.FileField()
    authorization_document = serializers.FileField(required=False)

    def validate_full_name(self, value):
        return " ".join(value.strip().split())

    def validate_email(self, value):
        value = value.strip().lower()

        if Doctor.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "A doctor with this email already exists."
            )

        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already associated with an account."
            )

        return value

    def validate_medical_registration_number(self, value):
        value = value.strip()

        if Doctor.objects.filter(
            medical_registration_number__iexact=value
        ).exists():
            raise serializers.ValidationError(
                "This medical registration number is already registered."
            )

        return value

    def validate_clinic_license_number(self, value):
        value = value.strip()

        if Clinic.objects.filter(
            license_number__iexact=value
        ).exists():
            raise serializers.ValidationError(
                "This clinic license number is already registered."
            )

        return value

    def validate_medical_council(self, value):
        return value.strip()

    def validate_clinic_name(self, value):
        return value.strip()

    def validate_clinic_address(self, value):
        return value.strip()
