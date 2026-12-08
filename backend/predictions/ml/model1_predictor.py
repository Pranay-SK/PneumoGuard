
import json
from pathlib import Path

import joblib
import pandas as pd
from django.conf import settings
import numpy as np


MODEL_DIR = Path(settings.BASE_DIR) / "model_files"
MODEL_PATH = MODEL_DIR / "severity_xgboost.joblib"
FEATURES_PATH = MODEL_DIR / "severity_features.json"

EXPECTED_FEATURES = [
    "age",
    "cough",
    "fever",
    "dyspnea",
    "chest_pain",
    "sputum",
    "temperature",
    "heart_rate",
    "respiratory_rate",
    "systolic_bp",
    "diastolic_bp",
    "urea_mmol_l",
    "curb65_score",
    "ed_acuity",
    "oxygen_saturation",
]

_model = None


def _value(obj, name):
    """Return a field value, or None if the field is unavailable."""
    return getattr(obj, name, None)


def _number(value):
    """Convert usable values to numbers without inventing missing data."""
    if value is None or value == "":
        return None

    try:
        result = float(value)
        return result if pd.notna(result) else None
    except (TypeError, ValueError):
        return None


def load_model():
    global _model

    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

        with open(FEATURES_PATH, encoding="utf-8") as file:
            features = json.load(file)

        if features != EXPECTED_FEATURES:
            raise ValueError(
                "Feature names/order do not match the trained model."
            )

        _model = joblib.load(MODEL_PATH)

    return _model



def assessment_to_features(assessment):
    patient = assessment.patient

    values = {
        "age": _value(patient, "age"),
        "cough": _value(assessment, "cough"),
        "fever": _value(assessment, "fever"),
        "dyspnea": _value(assessment, "dyspnea"),
        "chest_pain": _value(assessment, "chest_pain"),
        "sputum": _value(assessment, "sputum"),
        "temperature": _value(assessment, "temperature"),
        "heart_rate": _value(assessment, "heart_rate"),
        "respiratory_rate": _value(assessment, "respiratory_rate"),
        "systolic_bp": _value(assessment, "systolic_bp"),
        "diastolic_bp": _value(assessment, "diastolic_bp"),
        "urea_mmol_l": _value(assessment, "urea"),
        "curb65_score": _value(assessment, "curb65_score"),
        "ed_acuity": _value(assessment, "ed_acuity"),
        "oxygen_saturation": _value(
            assessment, "oxygen_saturation"
        ),
    }

    result = {}

    for name in EXPECTED_FEATURES:
        value = values[name]

        if name in {
            "cough",
            "fever",
            "dyspnea",
            "chest_pain",
            "sputum",
        }:
            value = int(bool(value)) if value is not None else None

        result[name] = _number(value)

    return result


def explain_mortality_risk(model, row):
    """
    Explain the positive-class XGBoost prediction using SHAP.

    The explanation is calculated on the same preprocessed feature
    representation received by the XGBoost classifier.
    """
    try:
        import shap

        classifier = model.named_steps.get("model")

        if classifier is None:
            raise ValueError(
                "Expected an XGBClassifier step named 'model'."
            )

        # Apply the exact preprocessing pipeline used during prediction.
        preprocessor = model[:-1]
        transformed_row = preprocessor.transform(row)

        # Obtain feature names after imputation and missingness indicators.
        try:
            transformed_names = list(
                preprocessor.get_feature_names_out()
            )
        except (AttributeError, ValueError):
            transformed_names = [
                f"transformed_feature_{i}"
                for i in range(transformed_row.shape[1])
            ]

        explainer = shap.TreeExplainer(classifier)
        raw_shap_values = explainer.shap_values(transformed_row)

        classes = list(classifier.classes_)

        if 1 not in classes:
            raise ValueError("Positive target class 1 was not found.")

        positive_index = classes.index(1)

        # Handle SHAP output formats across versions.
        if isinstance(raw_shap_values, list):
            shap_values = np.asarray(
                raw_shap_values[positive_index]
            )[0]
        else:
            shap_array = np.asarray(raw_shap_values)

            if shap_array.ndim == 3:
                shap_values = shap_array[0, :, positive_index]
            elif shap_array.ndim == 2:
                shap_values = shap_array[0]
            else:
                raise ValueError(
                    f"Unexpected SHAP output shape: {shap_array.shape}"
                )

        expected_value = np.asarray(explainer.expected_value)

        if expected_value.ndim == 0:
            base_value = float(expected_value)
        else:
            base_value = float(expected_value[positive_index])

        if len(transformed_names) != len(shap_values):
            raise ValueError(
                "SHAP feature count does not match transformed feature names."
            )

        contributions = [
            {
                "feature": name,
                "shap_value": round(float(value), 6),
                "absolute_importance": round(abs(float(value)), 6),
            }
            for name, value in zip(transformed_names, shap_values)
        ]

        contributions.sort(
            key=lambda item: item["absolute_importance"],
            reverse=True,
        )

        return {
            "status": "available",
            "explanation_type": "xgboost_raw_output",
            "base_value": round(base_value, 6),
            "features": contributions,
            "note": (
                "SHAP contributions explain the XGBoost raw model output. "
                "They are not percentage-point changes in mortality "
                "probability and do not establish causation."
            ),
        }

    except ImportError:
        return {
            "status": "unavailable",
            "features": [],
            "note": "Install the SHAP package to enable explanations.",
        }

    except Exception as exc:
        return {
            "status": "error",
            "features": [],
            "note": f"SHAP explanation could not be generated: {str(exc)}",
        }





def predict_mortality_risk(assessment):
    features = assessment_to_features(assessment)

    row = pd.DataFrame(
        [[features[name] for name in EXPECTED_FEATURES]],
        columns=EXPECTED_FEATURES,
    )

    model = load_model()
    probabilities = model.predict_proba(row)

    classifier = model.named_steps.get("model")

    if classifier is None:
        raise ValueError(
            "Expected an XGBClassifier step named 'model'."
        )

    classes = list(classifier.classes_)

    if 1 not in classes:
        raise ValueError(
            f"Positive target class 1 not found: {classes}"
        )

    probability = float(
        probabilities[0, classes.index(1)]
    )

    shap_explanation = explain_mortality_risk(model, row)

    return {
        "mortality_probability": probability,
        "mortality_probability_percent": round(
            probability * 100, 2
        ),
        "target": "in-hospital mortality",
        "features": features,
        "shap_explanation": shap_explanation,
    }
