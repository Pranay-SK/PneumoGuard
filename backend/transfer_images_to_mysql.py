

import os

# Configure Django before importing application models.
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()

import hashlib
import io

from PIL import Image
from django.db import transaction

from patients.models import XRayImage, XRayImageBlob
from predictions.models import XRayPrediction, XRayPredictionBlob


def transfer_xrays():
    transferred = 0
    skipped = 0
    errors = 0

    for xray in XRayImage.objects.order_by("id"):
        if not xray.image or not xray.image.storage.exists(xray.image.name):
            print(f"SKIP X-ray {xray.id}: source file missing")
            skipped += 1
            continue

        try:
            with xray.image.open("rb") as source:
                original_bytes = source.read()

            checksum = hashlib.sha256(original_bytes).hexdigest()

            with Image.open(io.BytesIO(original_bytes)) as image:
                image_format = image.format or ""
                width, height = image.size

            with transaction.atomic():
                blob, created = XRayImageBlob.objects.get_or_create(
                    xray_image=xray,
                    defaults={
                        "original_image": original_bytes,
                        "image_format": image_format,
                        "original_width": width,
                        "original_height": height,
                        "checksum_sha256": checksum,
                    },
                )

            if created:
                transferred += 1
                print(
                    f"STORED X-ray {xray.id}: "
                    f"{len(original_bytes)} bytes, "
                    f"{width}x{height}, {image_format}"
                )
            else:
                skipped += 1
                print(f"EXISTS X-ray {xray.id}: left unchanged")

        except Exception as exc:
            errors += 1
            print(f"ERROR X-ray {xray.id}: {exc}")

    print(
        f"\nX-ray transfer complete: "
        f"{transferred} stored, {skipped} skipped, {errors} errors"
    )


def transfer_gradcam():
    transferred = 0
    skipped = 0
    errors = 0

    for prediction in XRayPrediction.objects.order_by("id"):
        heatmap = prediction.heatmap

        if not heatmap or not heatmap.name:
            print(f"SKIP prediction {prediction.id}: no Grad-CAM file")
            skipped += 1
            continue

        if not heatmap.storage.exists(heatmap.name):
            print(f"SKIP prediction {prediction.id}: file missing")
            skipped += 1
            continue

        try:
            with heatmap.open("rb") as source:
                overlay_bytes = source.read()

            if not overlay_bytes:
                raise ValueError("Grad-CAM file is empty")

            with transaction.atomic():
                blob, created = XRayPredictionBlob.objects.get_or_create(
                    prediction=prediction,
                    defaults={"gradcam_overlay": overlay_bytes},
                )

            if created:
                transferred += 1
                print(
                    f"STORED Grad-CAM prediction {prediction.id}: "
                    f"{len(overlay_bytes)} bytes"
                )
            else:
                skipped += 1
                print(
                    f"EXISTS prediction {prediction.id}: "
                    "left unchanged"
                )

        except Exception as exc:
            errors += 1
            print(f"ERROR prediction {prediction.id}: {exc}")

    print(
        f"\nGrad-CAM transfer complete: "
        f"{transferred} stored, {skipped} skipped, {errors} errors"
    )


if __name__ == "__main__":
    print("Starting X-ray transfer...")
    transfer_xrays()

    print("\nStarting Grad-CAM transfer...")
    transfer_gradcam()

    print("\nImage transfer process finished.")



def transfer_xrays():
    transferred = 0
    skipped = 0

    for xray in XRayImage.objects.select_related("patient").order_by("id"):
        if not xray.image or not xray.image.storage.exists(xray.image.name):
            print(f"SKIP X-ray {xray.id}: source file missing")
            skipped += 1
            continue

        with xray.image.open("rb") as source:
            original_bytes = source.read()

        checksum = hashlib.sha256(original_bytes).hexdigest()

        try:
            with Image.open(io.BytesIO(original_bytes)) as image:
                image_format = image.format or ""
                width, height = image.size
        except Exception as exc:
            print(f"ERROR X-ray {xray.id}: cannot read image: {exc}")
            continue

        with transaction.atomic():
            blob, created = XRayImageBlob.objects.get_or_create(
                xray_image=xray,
                defaults={
                    "original_image": original_bytes,
                    "image_format": image_format,
                    "original_width": width,
                    "original_height": height,
                    "checksum_sha256": checksum,
                },
            )

        if created:
            transferred += 1
            print(f"STORED X-ray {xray.id}: {len(original_bytes)} bytes")
        else:
            print(f"EXISTS X-ray {xray.id}: left unchanged")
            skipped += 1

    print(f"\nX-ray transfer complete: {transferred} stored, {skipped} skipped")


def transfer_gradcam():
    transferred = 0
    skipped = 0

    for prediction in XRayPrediction.objects.order_by("id"):
        heatmap = prediction.heatmap

        if not heatmap or not heatmap.name:
            print(f"SKIP prediction {prediction.id}: no Grad-CAM file")
            skipped += 1
            continue

        if not heatmap.storage.exists(heatmap.name):
            print(f"SKIP prediction {prediction.id}: file missing")
            skipped += 1
            continue

        with heatmap.open("rb") as source:
            overlay_bytes = source.read()

        with transaction.atomic():
            blob, created = XRayPredictionBlob.objects.get_or_create(
                prediction=prediction,
                defaults={"gradcam_overlay": overlay_bytes},
            )

        if created:
            transferred += 1
            print(
                f"STORED Grad-CAM prediction {prediction.id}: "
                f"{len(overlay_bytes)} bytes"
            )
        else:
            print(f"EXISTS prediction {prediction.id}: left unchanged")
            skipped += 1

    print(
        f"\nGrad-CAM transfer complete: "
        f"{transferred} stored, {skipped} skipped"
    )


if __name__ == "__main__":
    print("Starting X-ray transfer...")
    transfer_xrays()

    print("\nStarting Grad-CAM transfer...")
    transfer_gradcam()
