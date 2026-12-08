import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { xrayAPI } from "../services/api";

const XRayResult = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [imageUrls, setImageUrls] = useState({
    original: null,
    gradcam: null,
    localization: null,
  });
  const [imageLoading, setImageLoading] = useState(true);

  const state = location.state || {};
  const patient = state.patient;
  const assessment = state.assessment;
  const clinicalPrediction = state.clinicalPrediction;
  const xrayImage = state.xrayImage;
  const rawPrediction = state.prediction?.data || state.prediction;

  const prediction =
    rawPrediction?.prediction &&
    typeof rawPrediction.prediction === "object"
      ? rawPrediction.prediction
      : rawPrediction;

  useEffect(() => {
    let cancelled = false;
    const createdUrls = [];

    const loadImages = async () => {
      setImageLoading(true);

      const newUrls = {
        original: null,
        gradcam: null,
        localization: null,
      };

      const createObjectUrl = (blob, key) => {
        if (!(blob instanceof Blob)) {
          throw new Error(`${key} response was not an image blob.`);
        }
        const url = URL.createObjectURL(blob);
        createdUrls.push(url);
        newUrls[key] = url;
      };

      const xrayId = xrayImage?.id;
      const predictionId = prediction?.id;
      const requests = [];

      if (xrayId) {
        requests.push(
          xrayAPI
            .getOriginalImage(xrayId)
            .then((response) => createObjectUrl(response.data, "original"))
            .catch((error) =>
              console.error("Failed to load original X-ray:", error)
            )
        );
      }

      if (predictionId) {
        requests.push(
          xrayAPI
            .getGradCAM(predictionId)
            .then((response) => createObjectUrl(response.data, "gradcam"))
            .catch((error) =>
              console.error("Failed to load Grad-CAM:", error)
            )
        );

        requests.push(
          xrayAPI
            .getLocalization(predictionId)
            .then((response) => createObjectUrl(response.data, "localization"))
            .catch((error) =>
              console.error("Failed to load localization image:", error)
            )
        );
      }

      await Promise.all(requests);

      if (!cancelled) {
        setImageUrls(newUrls);
        setImageLoading(false);
      } else {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
      }
    };

    loadImages();

    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [xrayImage?.id, prediction?.id]);

  const formatPercent = (value) => {
    if (value === undefined || value === null || value === "") return "N/A";
    const number = Number(value);
    if (!Number.isFinite(number)) return "N/A";
    return `${(number <= 1 ? number * 100 : number).toFixed(2)}%`;
  };

  if (!patient || !assessment || !prediction?.predicted_class) {
    return (
      <main className="xr-page">
        <div className="xr-unavailable">
          <div className="xr-empty-icon">!</div>
          <p className="xr-eyebrow">PNEUMOGUARD · IMAGING WORKSPACE</p>
          <h1>X-ray result unavailable</h1>
          <p>Please upload and analyze a chest X-ray first.</p>
          <button
            type="button"
            className="xr-primary-button"
            onClick={() => navigate("/patients")}
          >
            Back to patients <span>→</span>
          </button>
        </div>
      </main>
    );
  }

  const probabilityItems = [
    { label: "Normal", value: prediction.normal_probability, tone: "normal" },
    {
      label: "Bacterial pneumonia",
      value: prediction.bacterial_probability,
      tone: "bacterial",
    },
    {
      label: "Viral pneumonia",
      value: prediction.viral_probability,
      tone: "viral",
    },
  ];

  const predictedClass = String(prediction.predicted_class);
  const normalizedClass = predictedClass.toLowerCase();
  const resultTone = normalizedClass.includes("normal")
    ? "normal"
    : normalizedClass.includes("viral")
      ? "viral"
      : "bacterial";

  const handleDiagnosis = () => {
    navigate(`/assessments/${assessment.id}/confirm-diagnosis`, {
      state: {
        patient,
        assessment,
        clinicalPrediction,
        xrayImage,
        prediction,
      },
    });
  };

  const imagePanel = (title, subtitle, imageKey, alt, fallback, caption) => (
    <section className="xr-card xr-image-card">
      <div className="xr-card-heading">
        <div>
          <p className="xr-eyebrow">IMAGE REVIEW</p>
          <h2>{title}</h2>
          <p className="xr-card-subtitle">{subtitle}</p>
        </div>
        <span className="xr-image-tag">CNN visual</span>
      </div>

      <div className="xr-image-stage">
        {imageLoading ? (
          <div className="xr-image-state">
            <span className="xr-spinner" />
            <span>Loading image...</span>
          </div>
        ) : imageUrls[imageKey] ? (
          <img src={imageUrls[imageKey]} alt={alt} />
        ) : (
          <div className="xr-image-state xr-image-missing">
            <span className="xr-missing-icon">▧</span>
            <strong>Image unavailable</strong>
            <span>{fallback}</span>
          </div>
        )}
      </div>
      {caption && <p className="xr-image-caption">{caption}</p>}
    </section>
  );

  return (
    <main className="xr-page">
      <div className="xr-shell">
        <header className="xr-page-header">
          <div>
            <p className="xr-eyebrow">PNEUMOGUARD · MODEL 2</p>
            <h1>Chest X-ray analysis result</h1>
            <p className="xr-page-description">
              CNN classification, model confidence and image explainability review.
            </p>
          </div>
          <button
            type="button"
            className="xr-back-link"
            onClick={() => navigate(-1)}
          >
            <span>←</span> Back
          </button>
        </header>

        <section className="xr-patient-banner">
          <div className="xr-patient-avatar">
            {String(patient.name || "P").trim().charAt(0).toUpperCase()}
          </div>
          <div className="xr-patient-details">
            <p className="xr-eyebrow">PATIENT RECORD</p>
            <h2>{patient.name}</h2>
            <div className="xr-patient-meta">
              <span>Patient ID <strong>{patient.patient_id || "N/A"}</strong></span>
              <span>Assessment <strong>#{assessment.id}</strong></span>
              <span>X-ray <strong>#{xrayImage?.id || prediction.xray_image || "N/A"}</strong></span>
            </div>
          </div>
          <div className="xr-record-status">
            <span />
            CNN result available
          </div>
        </section>

        <section className="xr-result-overview">
          <div className="xr-card xr-prediction-card">
            <div className="xr-card-heading">
              <div>
                <p className="xr-eyebrow">AI CLASSIFICATION</p>
                <h2>Predicted class</h2>
              </div>
              <span className="xr-model-chip">Model 2 · CNN</span>
            </div>

            <div className={`xr-prediction-value xr-tone-${resultTone}`}>
              <span className="xr-result-indicator" />
              <strong>{predictedClass}</strong>
            </div>

            <div className="xr-confidence-row">
              <div>
                <span>Model confidence</span>
                <strong>{formatPercent(prediction.confidence)}</strong>
              </div>
              <span className="xr-confidence-caption">
                Confidence reported by the CNN model
              </span>
            </div>
          </div>

          <div className="xr-card xr-probability-card">
            <div className="xr-card-heading">
              <div>
                <p className="xr-eyebrow">CLASS DISTRIBUTION</p>
                <h2>Class probabilities</h2>
                <p className="xr-card-subtitle">
                  Model output across the three supported classes
                </p>
              </div>
            </div>

            <div className="xr-probability-list">
              {probabilityItems.map((item) => {
                const numericValue = Number(item.value);
                const percentage =
                  item.value == null || !Number.isFinite(numericValue)
                    ? 0
                    : Math.min(
                        100,
                        Math.max(
                          0,
                          numericValue <= 1 ? numericValue * 100 : numericValue
                        )
                      );

                return (
                  <div className="xr-probability-item" key={item.label}>
                    <div className="xr-probability-label">
                      <span className={`xr-dot xr-dot-${item.tone}`} />
                      <span>{item.label}</span>
                      <strong>{formatPercent(item.value)}</strong>
                    </div>
                    <div className="xr-progress-track">
                      <div
                        className={`xr-progress-fill xr-fill-${item.tone}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <div className="xr-section-heading">
          <div>
            <p className="xr-eyebrow">VISUAL EXPLANATION</p>
            <h2>Image analysis workspace</h2>
          </div>
          <p>Review the source image and model-generated visualizations.</p>
        </div>

        <section className="xr-image-grid">
          {imagePanel(
            "Original chest X-ray",
            "Uploaded radiograph used for CNN inference",
            "original",
            "Original uploaded chest X-ray",
            "The original X-ray could not be retrieved.",
            null
          )}

          {imagePanel(
            "Grad-CAM heatmap",
            "Model activation overlay on the chest radiograph",
            "gradcam",
            "Grad-CAM heatmap overlay showing model activation",
            "Grad-CAM visualization is not available for this prediction.",
            "The heatmap indicates image regions that influenced model activation. It should not be interpreted as a confirmed lesion map."
          )}

          {imagePanel(
            "Activation-region localization",
            "Approximate high-activation region visualization",
            "localization",
            "Dotted outline showing approximate high-activation regions",
            "Activation-region localization is not available for this prediction.",
            "The dotted outline indicates approximate high-activation regions identified by the model. It is not a verified pneumonia lesion boundary or medical segmentation."
          )}
        </section>

        <section className="xr-clinical-notice">
          <div className="xr-notice-icon">!</div>
          <div>
            <strong>Doctor review required</strong>
            <p>
              This AI prediction is intended to support clinical review and is
              not a confirmed diagnosis. The doctor must interpret the X-ray,
              review the clinical findings and record the final diagnosis.
            </p>
          </div>
        </section>

        <footer className="xr-actions">
          <button
            type="button"
            className="xr-secondary-button"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
          <button
            type="button"
            className="xr-primary-button"
            onClick={handleDiagnosis}
          >
            Proceed to doctor diagnosis <span>→</span>
          </button>
        </footer>
      </div>
    </main>
  );
};

export default XRayResult;
