from pathlib import Path
import json

import joblib
import pandas as pd


# --------------------------------------------------
# Paths
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "model_files" / "severity_xgboost.joblib"
FEATURES_PATH = BASE_DIR / "model_files" / "severity_features.json"


# --------------------------------------------------
# Load model and feature list
# --------------------------------------------------

model = joblib.load(MODEL_PATH)

with open(FEATURES_PATH, "r", encoding="utf-8") as file:
    FEATURES = json.load(file)


# --------------------------------------------------
# Prediction function
# --------------------------------------------------

def predict_severity(assessment):
    """
    Generate severity prediction using the trained
    XGBoost Model 1.
    """

    patient = assessment.patient

    input_data = {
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

        "urea": assessment.urea,

        "age_65_plus": int(assessment.age_65_plus),
        "curb65_score": assessment.curb65_score,
    }

    # Ensure exact feature order used during training
    input_df = pd.DataFrame([input_data])[FEATURES]

    # Generate prediction
    severity_score = float(model.predict(input_df)[0])

    # Keep score within 0–100
    severity_score = max(0.0, min(100.0, severity_score))

    # Convert score to level
    if severity_score < 33.33:
        severity_level = "LOW"

    elif severity_score < 66.66:
        severity_level = "MODERATE"

    else:
        severity_level = "HIGH"

    return {
        "severity_score": round(severity_score, 2),
        "severity_level": severity_level,
    }