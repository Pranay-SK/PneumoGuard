
import csv
from pathlib import Path

import numpy as np

from patients.models import ClinicalAssessment, XRayImage
from predictions.ml.efficientnet_extractor import extract_xray_embedding


# --------------------------------------------------
# Configuration
# --------------------------------------------------

OUTPUT_DIR = Path(__file__).resolve().parent.parent.parent / "model_files"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_CSV = OUTPUT_DIR / "fusion_dataset.csv"

# Only add pairs after confirming they represent
# the same clinical episode using source records.
VERIFIED_PAIRS = [
    # (assessment_id, xray_image_id, confirmed_label)
    # Example: (6, 3, "BACTERIAL")
    # Example: (5, 2, "NORMAL")
]

VALID_LABELS = {"NORMAL", "BACTERIAL", "VIRAL"}


# --------------------------------------------------
# Clinical features
# --------------------------------------------------

def get_clinical_features(assessment):
    patient = assessment.patient

    return {
        "patient_id": patient.id,
        "assessment_id": assessment.id,
        "age": patient.age,
        "cough": int(assessment.cough),
        "fever": int(assessment.fever),
        "dyspnea": int(assessment.dyspnea),
        "chest_pain": int(assessment.chest_pain),
        "sputum": int(assessment.sputum),
        "confusion": int(assessment.confusion),
        "temperature": assessment.temperature,
        "heart_rate": assessment.heart_rate,
        "respiratory_rate": assessment.respiratory_rate,
        "systolic_bp": assessment.systolic_bp,
        "diastolic_bp": assessment.diastolic_bp,
        "oxygen_saturation": assessment.oxygen_saturation,
        "urea": assessment.urea,
        "curb65_score": assessment.curb65_score,
    }


# --------------------------------------------------
# Export dataset
# --------------------------------------------------

def export_dataset():
    if not VERIFIED_PAIRS:
        raise ValueError(
            "No verified pairs configured. "
            "Verify clinical episodes and diagnostic labels first."
        )

    rows = []

    for assessment_id, xray_id, label in VERIFIED_PAIRS:

        label = label.upper()

        if label not in VALID_LABELS:
            raise ValueError(
                f"Invalid diagnostic label: {label}"
            )

        assessment = ClinicalAssessment.objects.select_related(
            "patient"
        ).get(id=assessment_id)

        xray = XRayImage.objects.get(id=xray_id)

        if assessment.patient_id != xray.patient_id:
            raise ValueError(
                f"Patient mismatch: assessment {assessment_id}, "
                f"X-ray {xray_id}"
            )

        embedding = extract_xray_embedding(xray.image.path)

        if embedding.shape != (1280,):
            raise ValueError(
                f"Unexpected embedding shape: {embedding.shape}"
            )

        if not np.all(np.isfinite(embedding)):
            raise ValueError("Invalid embedding values.")

        row = {
            **get_clinical_features(assessment),
            "xray_id": xray.id,
            "label": label,
        }

        for index, value in enumerate(embedding):
            row[f"image_feature_{index}"] = float(value)

        rows.append(row)

    if len({row["patient_id"] for row in rows}) < 2:
        raise ValueError(
            "At least two distinct patients are required "
            "for a patient-separated dataset."
        )

    fieldnames = list(rows[0].keys())

    with open(
        OUTPUT_CSV,
        "w",
        newline="",
        encoding="utf-8"
    ) as file:
        writer = csv.DictWriter(
            file,
            fieldnames=fieldnames
        )
        writer.writeheader()
        writer.writerows(rows)

    print("Dataset exported:", OUTPUT_CSV)
    print("Number of records:", len(rows))
    print("Number of patients:", len({
        row["patient_id"] for row in rows
    }))


if __name__ == "__main__":
    export_dataset()
