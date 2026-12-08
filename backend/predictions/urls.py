from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    ClinicalPredictionAPIView,
    XRayPredictionAPIView,
    ClinicalPredictionViewSet,
)


router = DefaultRouter()

router.register(
    r"clinical-predictions",
    ClinicalPredictionViewSet,
    basename="clinical-prediction"
)


urlpatterns = [
    path(
        "predict/clinical/",
        ClinicalPredictionAPIView.as_view(),
        name="clinical-prediction"
    ),

    path(
        "predict/xray/",
        XRayPredictionAPIView.as_view(),
        name="xray-prediction"
    ),
]

urlpatterns += router.urls