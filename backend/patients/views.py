
from django.utils import timezone
from .serializers import PatientXRayHistorySerializer
from rest_framework import viewsets, status
import hashlib
from io import BytesIO
from PIL import Image
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from rest_framework import viewsets


from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.http import HttpResponse
from django.shortcuts import get_object_or_404

from .models import XRayImageBlob
from predictions.models import XRayPrediction, XRayPredictionBlob

from .models import Patient, XRayImage


from doctors.models import Doctor

from .models import (
    Patient,
    ClinicalAssessment,
    XRayImage,
)

from .serializers import (
    PatientSerializer,
    ClinicalAssessmentSerializer,
    XRayImageSerializer,
    DiagnosisConfirmationSerializer,
)


def get_approved_doctor(request):
    if not request.user.is_authenticated:
        raise PermissionDenied("Authentication required.")

    try:
        doctor = request.user.doctor_profile
    except Doctor.DoesNotExist:
        raise PermissionDenied("Doctor profile not found.")

    if (
        not request.user.is_active
        or doctor.status != "APPROVED"
        or not doctor.is_activated
    ):
        raise PermissionDenied(
            "Your doctor account is not approved and activated."
        )

    return doctor


def get_doctor_initials(full_name):
    words = full_name.strip().split()

    initials = "".join(
        word[0] for word in words if word
    ).upper()

    if not initials:
        raise ValueError("Doctor name is required to generate patient ID.")

    return initials


class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        doctor = get_approved_doctor(self.request)

        return Patient.objects.filter(
            doctor=doctor
        ).order_by("-created_at")

    def perform_create(self, serializer):
        current_doctor = get_approved_doctor(self.request)

        try:
            with transaction.atomic():

                # Lock the doctor's row while allocating the sequence.
                doctor = Doctor.objects.select_for_update().get(
                    pk=current_doctor.pk
                )

                if not doctor.doctor_unique_id:
                    raise PermissionDenied(
                        "Doctor unique ID is not configured."
                    )

                doctor_id_parts = doctor.doctor_unique_id.split("-")

                if len(doctor_id_parts) < 3:
                    raise PermissionDenied(
                        "Doctor unique ID has an invalid format."
                    )

                doctor_number = doctor_id_parts[2]
                doctor_initials = get_doctor_initials(
                    doctor.full_name
                )

                next_sequence = doctor.patient_sequence + 1

                generated_patient_id = (
                    f"PG-{doctor_number}-"
                    f"{doctor_initials}-"
                    f"{next_sequence:06d}"
                )

                # Save the patient and sequence in the same transaction.
                serializer.save(
                    patient_id=generated_patient_id,
                    doctor=doctor,
                )

                doctor.patient_sequence = next_sequence
                doctor.save(
                    update_fields=["patient_sequence"]
                )

        except ValueError as exc:
            raise PermissionDenied(str(exc))


class ClinicalAssessmentViewSet(viewsets.ModelViewSet):
    serializer_class = ClinicalAssessmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        doctor = get_approved_doctor(self.request)

        return ClinicalAssessment.objects.filter(
            patient__doctor=doctor
        ).order_by("-created_at")



class XRayImageViewSet(viewsets.ModelViewSet):
    serializer_class = XRayImageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        doctor = get_approved_doctor(self.request)

        return XRayImage.objects.filter(
            patient__doctor=doctor
        ).order_by("-uploaded_at")

    def perform_create(self, serializer):
        doctor = get_approved_doctor(self.request)

        with transaction.atomic():
            xray = serializer.save()

            # Keep the existing media file because the current
            # prediction pipeline still reads xray.image.path.
            xray.image.open("rb")
            try:
                image_bytes = xray.image.read()
            finally:
                xray.image.close()

            image = Image.open(BytesIO(image_bytes))
            image_format = image.format or "JPEG"
            width, height = image.size

            XRayImageBlob.objects.update_or_create(
                xray_image=xray,
                defaults={
                    "original_image": image_bytes,
                    "image_format": image_format,
                    "original_width": width,
                    "original_height": height,
                    "checksum_sha256": hashlib.sha256(
                        image_bytes
                    ).hexdigest(),
                },
            )




class DiagnosisConfirmationAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, assessment_id):
        doctor = get_approved_doctor(request)

        serializer = DiagnosisConfirmationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        xray_id = serializer.validated_data["xray_image_id"]
        prediction_id = serializer.validated_data["xray_prediction_id"]

        with transaction.atomic():
            # Lock the assessment to prevent simultaneous confirmations.
            try:
                assessment = (
                    ClinicalAssessment.objects
                    .select_for_update()
                    .select_related("patient")
                    .get(
                        id=assessment_id,
                        patient__doctor=doctor,
                    )
                )
            except ClinicalAssessment.DoesNotExist:
                return Response(
                    {"error": "Clinical assessment not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            # Prevent accidental overwriting of an existing confirmation.
            if assessment.confirmed_diagnosis != "PENDING":
                return Response(
                    {
                        "error": (
                            "This assessment already has a confirmed diagnosis."
                        )
                    },
                    status=status.HTTP_409_CONFLICT,
                )

            # The selected X-ray must belong to this assessment's patient.
            xray = XRayImage.objects.filter(
                pk=xray_id,
                patient_id=assessment.patient_id,
            ).first()

            if xray is None:
                return Response(
                    {
                        "error": (
                            "Selected X-ray does not belong to this patient."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # The prediction must belong to both this patient and this X-ray.
            prediction = XRayPrediction.objects.filter(
                pk=prediction_id,
                patient_id=assessment.patient_id,
                xray_image_id=xray.id,
            ).first()

            if prediction is None:
                return Response(
                    {
                        "error": (
                            "Selected prediction does not belong to "
                            "the selected X-ray and patient."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Save diagnosis and the exact reviewed image references together.
            assessment.confirmed_diagnosis = (
                serializer.validated_data["confirmed_diagnosis"]
            )
            assessment.diagnosis_notes = (
                serializer.validated_data.get("diagnosis_notes", "")
            )
            assessment.diagnosed_by = doctor.full_name
            assessment.diagnosis_confirmed_at = timezone.now()
            assessment.report_xray = xray
            assessment.report_xray_prediction = prediction

            assessment.save(
                update_fields=[
                    "confirmed_diagnosis",
                    "diagnosis_notes",
                    "diagnosed_by",
                    "diagnosis_confirmed_at",
                    "report_xray",
                    "report_xray_prediction",
                ]
            )

        return Response(
            {
                "message": "Diagnosis confirmed successfully.",
                "assessment_id": assessment.id,
                "patient_id": assessment.patient.patient_id,
                "confirmed_diagnosis": assessment.confirmed_diagnosis,
                "diagnosis_notes": assessment.diagnosis_notes,
                "diagnosed_by": assessment.diagnosed_by,
                "diagnosis_confirmed_at": (
                    assessment.diagnosis_confirmed_at
                ),
                "report_xray_id": assessment.report_xray_id,
                "report_xray_prediction_id": (
                    assessment.report_xray_prediction_id
                ),
            },
            status=status.HTTP_200_OK,
        )



class PatientXRayHistoryAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, patient_id):
        # Only retrieve patients belonging to the logged-in,
        # approved and activated doctor.
        try:
            patient = Patient.objects.get(
                id=patient_id,
                doctor__user=request.user,
                doctor__status="APPROVED",
                doctor__is_activated=True,
            )
        except Patient.DoesNotExist:
            return Response(
                {"error": "Patient not found or access denied."},
                status=status.HTTP_404_NOT_FOUND,
            )

        xray_images = (
            XRayImage.objects
            .filter(patient=patient)
            .prefetch_related("predictions")
            .order_by("-uploaded_at")
        )

        serializer = PatientXRayHistorySerializer(
            xray_images,
            many=True,
            context={"request": request},
        )

        return Response(
            {
                "patient": {
                    "id": patient.id,
                    "patient_id": patient.patient_id,
                    "name": patient.name,
                },
                "total_xrays": xray_images.count(),
                "xray_history": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class XRayImageBlobAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, xray_id):
        doctor = get_approved_doctor(request)

        xray = get_object_or_404(
            XRayImage,
            pk=xray_id,
            patient__doctor=doctor,
        )

        blob = get_object_or_404(
            XRayImageBlob,
            xray_image=xray,
        )

        image_format = blob.image_format.upper()

        content_type = {
            "JPEG": "image/jpeg",
            "JPG": "image/jpeg",
            "PNG": "image/png",
            "WEBP": "image/webp",
        }.get(image_format, "application/octet-stream")

        response = HttpResponse(
            bytes(blob.original_image),
            content_type=content_type,
        )

        response["Content-Disposition"] = "inline"
        response["Cache-Control"] = "private, no-store"

        return response


class GradCAMBlobAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, prediction_id):
        doctor = get_approved_doctor(request)

        prediction = get_object_or_404(
            XRayPrediction.objects.select_related(
                "patient",
                "xray_image",
            ),
            pk=prediction_id,
            patient__doctor=doctor,
            xray_image__patient__doctor=doctor,
        )

        # Verify that the prediction and X-ray belong to the same patient.
        if prediction.patient_id != prediction.xray_image.patient_id:
            return Response(
                {"error": "Prediction and X-ray patient mismatch."},
                status=status.HTTP_404_NOT_FOUND,
            )

        blob = get_object_or_404(
            XRayPredictionBlob,
            prediction=prediction,
        )

        if not blob.gradcam_overlay:
            return Response(
                {"error": "Grad-CAM image is not available."},
                status=status.HTTP_404_NOT_FOUND,
            )

        response = HttpResponse(
            bytes(blob.gradcam_overlay),
            content_type="image/png",
        )

        response["Content-Disposition"] = "inline"
        response["Cache-Control"] = "private, no-store"

        return response


class LocalizationBlobAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, prediction_id):
        doctor = get_approved_doctor(request)

        prediction = get_object_or_404(
            XRayPrediction.objects.select_related(
                "patient",
                "xray_image",
            ),
            pk=prediction_id,
            patient__doctor=doctor,
            xray_image__patient__doctor=doctor,
        )

        # Verify that the prediction and X-ray belong to the same patient.
        if prediction.patient_id != prediction.xray_image.patient_id:
            return Response(
                {"error": "Prediction and X-ray patient mismatch."},
                status=status.HTTP_404_NOT_FOUND,
            )

        blob = get_object_or_404(
            XRayPredictionBlob,
            prediction=prediction,
        )

        if not blob.localization_overlay:
            return Response(
                {"error": "Localization image is not available."},
                status=status.HTTP_404_NOT_FOUND,
            )

        response = HttpResponse(
            bytes(blob.localization_overlay),
            content_type="image/png",
        )

        response["Content-Disposition"] = "inline"
        response["Cache-Control"] = "private, no-store"

        return response


