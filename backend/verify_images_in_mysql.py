
import os
import django
import hashlib

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from patients.models import XRayImage, XRayImageBlob
from predictions.models import XRayPrediction, XRayPredictionBlob


print("========== DATABASE COUNTS ==========")
print("X-ray BLOBs:", XRayImageBlob.objects.count())
print("Grad-CAM BLOBs:", XRayPredictionBlob.objects.count())


print("\n========== X-RAY VERIFICATION ==========")

xray_verified = 0
xray_failed = 0

for xray in XRayImage.objects.order_by("id"):
    try:
        blob = XRayImageBlob.objects.get(xray_image=xray)

        with xray.image.open("rb") as source:
            original_bytes = source.read()

        source_hash = hashlib.sha256(original_bytes).hexdigest()
        stored_hash = hashlib.sha256(bytes(blob.original_image)).hexdigest()

        if source_hash == stored_hash == blob.checksum_sha256:
            xray_verified += 1
            print(f"PASS X-ray {xray.id}")
        else:
            xray_failed += 1
            print(f"FAIL X-ray {xray.id}")

    except Exception as exc:
        xray_failed += 1
        print(f"ERROR X-ray {xray.id}: {exc}")


print("\n========== GRAD-CAM VERIFICATION ==========")

gradcam_verified = 0
gradcam_failed = 0

for prediction in XRayPrediction.objects.order_by("id"):
    heatmap = prediction.heatmap

    if not heatmap or not heatmap.name:
        continue

    try:
        blob = XRayPredictionBlob.objects.get(prediction=prediction)

        with heatmap.open("rb") as source:
            source_bytes = source.read()

        stored_bytes = bytes(blob.gradcam_overlay or b"")

        if source_bytes == stored_bytes:
            gradcam_verified += 1
            print(f"PASS Grad-CAM prediction {prediction.id}")
        else:
            gradcam_failed += 1
            print(f"FAIL Grad-CAM prediction {prediction.id}")

    except Exception as exc:
        gradcam_failed += 1
        print(f"ERROR prediction {prediction.id}: {exc}")


print("\n========== FINAL SUMMARY ==========")
print("X-rays verified:", xray_verified)
print("X-ray failures:", xray_failed)
print("Grad-CAM verified:", gradcam_verified)
print("Grad-CAM failures:", gradcam_failed)
