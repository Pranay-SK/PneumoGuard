
from rest_framework.routers import DefaultRouter
from django.urls import path

from .views import (
    PatientViewSet,
    ClinicalAssessmentViewSet,
    XRayImageViewSet,
    DiagnosisConfirmationAPIView,
    PatientXRayHistoryAPIView,
    XRayImageBlobAPIView,
    GradCAMBlobAPIView,
    LocalizationBlobAPIView,
)

router = DefaultRouter()

router.register(
    r"patients",
    PatientViewSet,
    basename="patient"
)

router.register(
    r"assessments",
    ClinicalAssessmentViewSet,
    basename="assessment"
)

router.register(
    r"xray-images",
    XRayImageViewSet,
    basename="xray-image"
)

urlpatterns = [
    path(
        "assessments/<int:assessment_id>/confirm-diagnosis/",
        DiagnosisConfirmationAPIView.as_view(),
        name="confirm-diagnosis",
    ),

    path(
        "patients/<int:patient_id>/xray-history/",
        PatientXRayHistoryAPIView.as_view(),
        name="patient-xray-history",
    ),

    path(
    "xray-images/<int:xray_id>/image/",
    XRayImageBlobAPIView.as_view(),
    name="xray-image-blob",
),

path(
    "predictions/<int:prediction_id>/gradcam/",
    GradCAMBlobAPIView.as_view(),
    name="prediction-gradcam-blob",
),
path(
    "predictions/<int:prediction_id>/localization/",
    LocalizationBlobAPIView.as_view(),
    name="prediction-localization-blob",
),
]

urlpatterns += router.urls
