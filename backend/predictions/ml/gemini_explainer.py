
import json

from django.conf import settings
from google import genai
from google.genai import types


def generate_clinical_shap_explanation(shap_data):
    """
    Generate a plain-language interpretation of clinical SHAP values.

    Only model feature names and SHAP contributions are sent.
    No patient identifiers or personal information are included.
    """

    if not settings.GEMINI_API_KEY:
        raise ValueError("Gemini API key is not configured.")

    if not isinstance(shap_data, dict):
        raise ValueError("Invalid SHAP explanation data.")

    if shap_data.get("status") != "available":
        raise ValueError("SHAP explanation is unavailable.")

    features = shap_data.get("features", [])

    if not features:
        raise ValueError("No SHAP features were provided.")

    # Send only the minimum necessary model explanation data.
    safe_features = []

    for item in features[:10]:
        safe_features.append({
            "feature": str(item.get("feature", "Unknown")),
            "shap_value": float(item.get("shap_value", 0)),
            "absolute_importance": float(
                item.get("absolute_importance", 0)
            ),
        })

    model_evidence = {
        "explanation_type": shap_data.get("explanation_type"),
        "base_value": shap_data.get("base_value"),
        "features": safe_features,
    }

    prompt = f"""
You are explaining the output of a clinical machine-learning model
to a healthcare professional.

Interpret the supplied SHAP evidence accurately.

Important rules:
1. Explain which features have the largest contributions.
2. A positive SHAP value pushes the model raw output higher.
3. A negative SHAP value pushes the model raw output lower.
4. Do not describe SHAP values as probability percentages.
5. Do not claim that a feature caused a clinical outcome.
6. Do not invent clinical measurements or patient details.
7. Explain that SHAP describes model behaviour, not medical causation.
8. Do not recommend treatment or make a diagnosis.
9. If a feature name is unclear, preserve its original name rather
   than guessing its clinical meaning.

Return valid JSON with exactly these fields:
{{
  "summary": "Short overall interpretation",
  "feature_interpretations": [
    {{
      "feature": "Original feature name",
      "direction": "higher or lower",
      "interpretation": "Explanation of its model contribution"
    }}
  ],
  "limitations": "Important limitations of this explanation"
}}

SHAP evidence:
{json.dumps(model_evidence, ensure_ascii=False)}
"""

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY
    )

    response = client.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.2,
            response_mime_type="application/json",
        ),
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    try:
        explanation = json.loads(response.text)
    except json.JSONDecodeError as exc:
        raise ValueError(
            "Gemini returned invalid JSON."
        ) from exc

    required_fields = {
        "summary",
        "feature_interpretations",
        "limitations",
    }

    if not isinstance(explanation, dict):
        raise ValueError("Gemini response must be a JSON object.")

    if not required_fields.issubset(explanation):
        raise ValueError("Gemini response is missing required fields.")

    return explanation
