
import logging

from django.core.files.base import ContentFile

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, viewsets

from patients.models import ClinicalAssessment, XRayImage

from .models import (
    ClinicalPrediction,
    XRayPrediction,
    XRayPredictionBlob,
)

from .serializers import (
    ClinicalPredictionSerializer,
    XRayPredictionSerializer,
)

from predictions.ml.model1_predictor import predict_mortality_risk
from predictions.ml.xray_predictor import predict_xray


logger = logging.getLogger(__name__)


class ClinicalPredictionAPIView(APIView):

    def post(self, request):
        assessment_id = request.data.get("assessment_id")

        if not assessment_id:
            return Response(
                {"error": "assessment_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            assessment = ClinicalAssessment.objects.select_related(
                "patient",
                "patient__doctor",
            ).filter(
                patient__doctor__user=request.user,
                patient__doctor__status="APPROVED",
                patient__doctor__is_activated=True,
            ).get(id=assessment_id)

        except ClinicalAssessment.DoesNotExist:
            return Response(
                {"error": "Clinical assessment not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Run XGBoost prediction and native SHAP calculation.
        try:
            result = predict_mortality_risk(assessment)

        except (ValueError, TypeError, FileNotFoundError) as exc:
            return Response(
                {
                    "error": "Model 1 could not process this assessment.",
                    "details": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        except Exception:
            logger.exception("Clinical model prediction failed.")

            return Response(
                {"error": "Model 1 prediction failed."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        mortality_probability = result[
            "mortality_probability_percent"
        ]

        # Preserve CURB-65 as the workflow gate.
        # Mortality probability is not a CURB-65 severity score.
        curb65_score = assessment.curb65_score

        if curb65_score is None:
            workflow_path = "CLINICIAN_REVIEW"
            xray_required = None

            decision_message = (
                "CURB-65 score is unavailable. "
                "Clinical review is required."
            )

        elif curb65_score < 3:
            workflow_path = "CLINICAL_MANAGEMENT"
            xray_required = False

            decision_message = (
                "CURB-65 score is below 3. "
                "Proceed with clinician-led clinical management. "
                "Imaging may still be requested when clinically indicated."
            )

        else:
            workflow_path = "XRAY_REVIEW"
            xray_required = True

            decision_message = (
                "CURB-65 score is 3 or above. "
                "Proceed to the chest X-ray review pathway "
                "for clinician assessment."
            )

        # Retrieve original SHAP explanation from XGBoost.
        shap_data = result.get(
            "shap_explanation",
            {
                "status": "unavailable",
                "features": [],
                "note": "SHAP explanation was not returned by the model.",
            },
        )

        if not isinstance(shap_data, dict):
            shap_data = {
                "status": "unavailable",
                "features": [],
                "note": "Invalid SHAP explanation format.",
            }

        shap_available = (
            shap_data.get("status") == "available"
            and bool(shap_data.get("features"))
        )

        explanation_status = (
            "AVAILABLE" if shap_available else "UNAVAILABLE"
        )

        # Save prediction and original SHAP values.
        prediction, created = (
            ClinicalPrediction.objects.update_or_create(
                clinical_assessment=assessment,
                defaults={
                    "patient": assessment.patient,

                    # Legacy field: stores mortality percentage.
                    # It is NOT the CURB-65 severity score.
                    "severity_score": mortality_probability,
                    "severity_level": "UNASSESSED",
                    "necessary_action": decision_message,

                    # Store native SHAP data without external AI.
                    "shap_explanation": shap_data,

                    # Retain legacy fields for compatibility.
                    "ai_explanation": "",
                    "explanation_status": explanation_status,
                },
            )
        )

        serializer = ClinicalPredictionSerializer(prediction)

        return Response(
            {
                "message": "Model 1 prediction completed.",

                "prediction": serializer.data,

                "model1": {
                    "target": result["target"],
                    "mortality_probability": result[
                        "mortality_probability"
                    ],
                    "mortality_probability_percent": (
                        mortality_probability
                    ),
                    "features_used": result["features"],
                },

                "clinical_scores": {
                    "curb65_score": curb65_score,
                    "curb65_max_score": 5,
                    "model1_severity_score": None,
                    "severity_score_note": (
                        "CURB-65 is used as the current workflow score. "
                        "The XGBoost model predicts in-hospital mortality "
                        "and does not produce a separate validated 0-5 "
                        "severity score."
                    ),
                },

                "decision_gate": {
                    "threshold": 3,
                    "xray_required": xray_required,
                    "workflow_path": workflow_path,
                    "message": decision_message,
                },

                "xray_required": xray_required,

                # Return original SHAP explanation to the frontend.
                "shap_explanation": {
                    **shap_data,
                    "available": shap_available,
                    "explanation_status": explanation_status,
                },
            },
            status=status.HTTP_200_OK,
        )



class XRayPredictionAPIView(APIView):

    def post(self, request):
        xray_image_id = request.data.get("xray_image_id")

        if not xray_image_id:
            return Response(
                {"error": "xray_image_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            xray = XRayImage.objects.select_related(
                "patient",
                "patient__doctor",
            ).filter(
                patient__doctor__user=request.user,
                patient__doctor__status="APPROVED",
                patient__doctor__is_activated=True,
            ).get(id=xray_image_id)

        except XRayImage.DoesNotExist:
            return Response(
                {"error": "X-ray image not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            result = predict_xray(xray)

        except (ValueError, TypeError, FileNotFoundError) as exc:
            return Response(
                {
                    "error": "X-ray prediction or Grad-CAM generation failed.",
                    "details": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        except Exception:
            logger.exception("X-ray prediction failed.")

            return Response(
                {"error": "X-ray prediction failed."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        heatmap_bytes = result.get("heatmap_png")
        localization_bytes = result.get("localization_png")

        gradcam_available = bool(heatmap_bytes)
        localization_available = bool(localization_bytes)

        prediction, created = XRayPrediction.objects.update_or_create(
            xray_image=xray,
            defaults={
                "patient": xray.patient,
                "predicted_class": result["predicted_class"],
                "confidence": result["confidence"],
                "normal_probability": result["normal_probability"],
                "bacterial_probability": result["bacterial_probability"],
                "viral_probability": result["viral_probability"],
                "explanation_status": (
                    "AVAILABLE"
                    if gradcam_available and localization_available
                    else "UNAVAILABLE"
                ),
                "ai_explanation": "",
            },
        )

        # Save the original heatmap to the existing ImageField.
        if heatmap_bytes:
            prediction.heatmap.save(
                f"xray_{xray.id}_gradcam.png",
                ContentFile(heatmap_bytes),
                save=True,
            )

        # Save both visualizations in MySQL BLOB storage.
        XRayPredictionBlob.objects.update_or_create(
            prediction=prediction,
            defaults={
                "gradcam_overlay": heatmap_bytes,
                "localization_overlay": localization_bytes,
            },
        )

        serializer = XRayPredictionSerializer(
            prediction,
            context={"request": request},
        )

        return Response(
            {
                "message": "X-ray prediction completed.",
                "prediction": serializer.data,
                "gradcam": {
                    "available": gradcam_available,
                    "error": result.get("heatmap_error"),
                    "explanation_status": prediction.explanation_status,
                },
                "localization": {
                    "available": localization_available,
                },
            },
            status=status.HTTP_200_OK,
        )



class ClinicalPredictionViewSet(viewsets.ReadOnlyModelViewSet):

    serializer_class = ClinicalPredictionSerializer

    def get_queryset(self):
        return ClinicalPrediction.objects.filter(
            patient__doctor__user=self.request.user,
            patient__doctor__status="APPROVED",
            patient__doctor__is_activated=True,
        ).select_related(
            "patient",
            "clinical_assessment",
        ).order_by("-created_at")
