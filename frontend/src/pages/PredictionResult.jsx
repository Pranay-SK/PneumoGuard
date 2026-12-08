import { useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import html2pdf from "html2pdf.js";

function PredictionResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const reportRef = useRef(null);

  const { patient, assessment, prediction } = location.state || {};

  if (!patient || !assessment || !prediction) {
    return (
      <div className="page pr-page">
        <section className="pr-empty-state">
          <div className="pr-empty-icon">!</div>
          <span className="pr-eyebrow">PREDICTION REPORT</span>
          <h1>Assessment result unavailable</h1>
          <p>Please complete a clinical assessment first, then return to view its prediction report.</p>
          <button className="primary-button pr-button" onClick={() => navigate("/patients")}>
            Go to Patients <span aria-hidden="true">→</span>
          </button>
        </section>
      </div>
    );
  }

  const savedPrediction = prediction.prediction || {};
  const model1 = prediction.model1 || {};
  const clinicalScores = prediction.clinical_scores || {};
  const decisionGate = prediction.decision_gate || {};
  const shapExplanation = prediction.shap_explanation || {};

  // Model 1 mortality probability is separate from CURB-65.
  const mortalityProbability =
    model1.mortality_probability_percent ??
    savedPrediction.severity_score ??
    null;

  const curb65 =
    clinicalScores.curb65_score ??
    assessment.curb65_score ??
    null;

  const workflowPath = decisionGate.workflow_path || "CLINICIAN_REVIEW";
  const isXrayPath =
    workflowPath === "XRAY_REVIEW" ||
    workflowPath === "XRAY_ASSESSMENT";
  const showXrayButton = isXrayPath;
  const isLowPath = workflowPath === "CLINICAL_MANAGEMENT";
  const isPendingPath = workflowPath === "CLINICIAN_REVIEW";

  const features = model1.features_used || {};
  const shapFeatures = shapExplanation.features || [];

  const formatValue = (value, suffix = "") => {
    if (value === null || value === undefined || value === "") return "—";
    return `${value}${suffix}`;
  };

  const symptoms = [
    assessment.cough && "Cough",
    assessment.fever && "Fever",
    assessment.dyspnea && "Dyspnea",
    assessment.chest_pain && "Chest pain",
    assessment.sputum && "Sputum",
    assessment.confusion && "Confusion",
  ].filter(Boolean);

  const downloadPDF = () => {
    const element = reportRef.current;
    if (!element) {
      alert("Report content is unavailable.");
      return;
    }

    const patientName = (patient.name || "Patient").replace(/[^a-z0-9]/gi, "_");
    const options = {
      margin: [8, 9, 10, 9],
      filename: `PneumoGuard_Report_${patientName}_${assessment.id}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 1.5,
        useCORS: true,
        backgroundColor: "#ffffff",
        scrollY: 0,
        windowWidth: 1200,
      },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: {
        mode: ["css", "legacy"],
        avoid: [
          ".patient-banner",
          ".severity-result-card",
          ".curb-card",
          ".decision-gate-card",
          ".shap-feature",
          ".next-step-card",
          ".result-disclaimer",
        ],
      },
    };

    html2pdf().set(options).from(element).save();
  };

  const numericProbability = Number(mortalityProbability);
  const probabilityAvailable =
    mortalityProbability !== null &&
    mortalityProbability !== undefined &&
    mortalityProbability !== "" &&
    Number.isFinite(numericProbability);
  const probabilityDisplay = probabilityAvailable
    ? `${numericProbability.toFixed(2)}%`
    : "—";
  const probabilityBar = probabilityAvailable
    ? Math.max(0, Math.min(100, numericProbability))
    : 0;

  const maxImportance = Math.max(
    ...shapFeatures.map((feature) =>
      Number(feature.absolute_importance ?? Math.abs(feature.shap_value))
    ).filter(Number.isFinite),
    0.000001
  );

  const pathwayLabel = isLowPath
    ? "Clinical management"
    : isXrayPath
      ? "Chest X-ray review"
      : "Clinician review";

  return (
    <div className="page prediction-page pr-page">
      <header className="pr-page-heading">
        <div>
          <span className="pr-eyebrow">PNEUMOGUARD / CLINICAL WORKSPACE</span>
          <h1>Prediction result</h1>
          <p>AI-assisted clinical decision support based on the submitted assessment.</p>
        </div>
        <div className="pr-header-actions">
          <button className="secondary-button pr-button-secondary" onClick={() => navigate("/patients")}>
            <span aria-hidden="true">←</span> Patients
          </button>
          <button className="primary-button pr-button" onClick={downloadPDF}>
            <span aria-hidden="true">↓</span> Download report
          </button>
        </div>
      </header>

      <div ref={reportRef} className="prediction-report pr-report">
        <div className="pr-pdf-header">
          <div>
            <div className="pr-brand-mark">P</div>
            <div>
              <h2>PneumoGuard</h2>
              <p>Clinical Decision Support Report</p>
            </div>
          </div>
          <div className="pr-report-meta">
            <span>ASSESSMENT ID</span>
            <strong>#{assessment.id}</strong>
            <small>Generated {new Date().toLocaleDateString()}</small>
          </div>
        </div>

        <section className="patient-banner pr-patient-banner">
          <div className="pr-patient-identity">
            <div className="patient-avatar pr-avatar">
              {patient.name?.charAt(0)?.toUpperCase() || "P"}
            </div>
            <div className="patient-banner-info">
              <span className="pr-overline">PATIENT RECORD</span>
              <h2>{patient.name || "Unknown Patient"}</h2>
              <div className="patient-meta pr-patient-meta">
                <span>Patient ID <strong>{patient.patient_id ?? patient.id ?? "—"}</strong></span>
                <span>Age <strong>{patient.age ?? "—"}</strong></span>
                <span>Assessment <strong>#{assessment.id}</strong></span>
              </div>
            </div>
          </div>
          <div className="pr-ai-chip"><span /> AI decision support</div>
        </section>

        <section className="pr-section">
          <div className="pr-section-heading">
            <div>
              <span className="pr-overline">MODEL OUTPUTS</span>
              <h2>Clinical risk overview</h2>
              <p>Two distinct measures returned by the prediction workflow.</p>
            </div>
            <span className="pr-live-label"><i /> RESULT LOADED</span>
          </div>

          <div className="pr-metric-grid">
            <article className="severity-result-card pr-metric-card pr-mortality-card">
              <div className="pr-metric-topline">
                <div className="pr-metric-icon pr-icon-blue">↗</div>
                <span className="pr-model-tag">XGBoost model</span>
              </div>
              <span className="pr-metric-label">Estimated in-hospital mortality probability</span>
              <div className="severity-score pr-metric-value">{probabilityDisplay}</div>
              <div className="pr-progress-track" role="presentation">
                <div className="pr-progress-fill" style={{ width: `${probabilityBar}%` }} />
              </div>
              <div className="pr-metric-foot">
                <span className="severity-badge severity-unknown">Model estimate</span>
                <span className="pr-scale-caption">0–100% scale</span>
              </div>
              <p className="result-description pr-card-note">
                Model estimate for its in-hospital mortality prediction target. It is not a pneumonia diagnosis or CURB-65 score.
              </p>
            </article>

            <article className="curb-card pr-metric-card pr-curb-card">
              <div className="pr-metric-topline">
                <div className="pr-metric-icon pr-icon-violet">65</div>
                <span className="pr-model-tag">Clinical score</span>
              </div>
              <span className="pr-metric-label">CURB-65 score</span>
              <div className="curb-score pr-metric-value">
                {curb65 === null || curb65 === undefined ? "—" : curb65}
                <span>/ 5</span>
              </div>
              <div className="pr-curb-scale" aria-label="CURB-65 score scale">
                {[0, 1, 2, 3, 4].map((step) => (
                  <span key={step} className={curb65 !== null && curb65 !== undefined && step < Number(curb65) ? "is-filled" : ""} />
                ))}
              </div>
              <div className="pr-metric-foot">
                <span className="pr-score-caption">Clinical severity scoring</span>
                <span className="pr-scale-caption">0–5 scale</span>
              </div>
              <p className="result-description pr-card-note">
                Calculated separately from the XGBoost mortality probability. Verify that the clinical criteria were recorded correctly.
              </p>
            </article>
          </div>
        </section>

        <section className="assessment-summary-card decision-gate-card pr-panel pr-decision-panel">
          <div className="pr-section-heading">
            <div>
              <span className="pr-overline">WORKFLOW ROUTING</span>
              <h2>Clinical decision pathway</h2>
              <p>Configured routing based on the CURB-65 score.</p>
            </div>
            <span className="pr-threshold-tag">Configured threshold: 3</span>
          </div>
          <div className="decision-gate-content pr-decision-content">
            <div className="decision-score pr-decision-score">
              <span>CURB-65</span>
              <strong>{curb65 === null || curb65 === undefined ? "—" : `${curb65} / 5`}</strong>
              <small>Recorded score</small>
            </div>
            <div className="decision-information pr-decision-info">
              {isLowPath && <>
                <span className="severity-badge severity-low">Low-score pathway</span>
                <h3>Clinical management</h3>
                <p>{decisionGate.message || "Proceed to clinician-led clinical management and follow-up. Chest imaging may still be requested when clinically indicated."}</p>
              </>}
              {isXrayPath && <>
                <span className="severity-badge severity-high">Medium/high-score pathway</span>
                <h3>Chest X-ray review</h3>
                <p>{decisionGate.message || "The CURB-65 score meets the configured threshold. Proceed to the chest X-ray assessment pathway for clinician review."}</p>
              </>}
              {isPendingPath && <>
                <span className="severity-badge severity-unknown">Clinician review</span>
                <h3>Decision pending</h3>
                <p>{decisionGate.message || "The CURB-65 score is unavailable. Verify the clinical assessment before determining the workflow pathway."}</p>
              </>}
            </div>
          </div>
          <div className="pr-pathway-footer">
            <span>Current workflow</span>
            <strong>{pathwayLabel}</strong>
          </div>
        </section>

        <section className="assessment-summary-card pr-panel">
          <div className="pr-section-heading">
            <div>
              <span className="pr-overline">MODEL INTERPRETABILITY</span>
              <h2>SHAP feature contributions</h2>
              <p>Features contributing to the XGBoost model output.</p>
            </div>
            <span className={`pr-status-tag ${shapExplanation.status === "available" ? "is-available" : ""}`}>
              {shapExplanation.status || "Not returned"}
            </span>
          </div>

          {shapExplanation.status === "available" && shapFeatures.length > 0 ? (
            <div className="shap-feature-list pr-shap-list">
              {shapFeatures.slice(0, 10).map((item, index) => {
                const shapValue = Number(item.shap_value);
                const importance = Number(item.absolute_importance ?? Math.abs(shapValue));
                const width = Number.isFinite(importance)
                  ? Math.min(100, (importance / maxImportance) * 100)
                  : 0;
                return (
                  <div className="shap-feature pr-shap-feature" key={`${item.feature}-${index}`}>
                    <div className="shap-feature-heading pr-shap-heading">
                      <strong>{item.feature}</strong>
                      <span className={shapValue >= 0 ? "pr-shap-positive" : "pr-shap-negative"}>
                        {Number.isFinite(shapValue) ? `${shapValue > 0 ? "+" : ""}${shapValue.toFixed(4)}` : "—"}
                      </span>
                    </div>
                    <div className="shap-bar-background pr-shap-track">
                      <div className="shap-bar pr-shap-bar" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="pr-shap-empty">
              <span>i</span>
              <p>SHAP explanation is currently unavailable.{shapExplanation.note ? ` ${shapExplanation.note}` : " Check the backend SHAP response."}</p>
            </div>
          )}
          <p className="result-description pr-explain-note">
            SHAP values explain contributions to the XGBoost model's raw output. They are not causal effects or direct percentage-point changes in mortality probability.
          </p>
        </section>

        <section className="next-step-card pr-next-step">
          <div className="next-step-icon pr-next-icon">↗</div>
          <div className="next-step-content">
            <span className="next-step-label">CLINICAL DECISION PATHWAY</span>
            {isLowPath && <>
              <h2>Clinical management pathway</h2>
              <p>{decisionGate.message || "CURB-65 is below 3. Proceed to clinical management and follow-up."}</p>
            </>}
            {isXrayPath && <>
              <h2>Chest X-ray review pathway</h2>
              <p>{decisionGate.message || "CURB-65 is 3 or higher. Proceed to chest X-ray review, subject to clinician assessment."}</p>
            </>}
            {workflowPath === "CLINICIAN_REVIEW" && <>
              <h2>Clinician review required</h2>
              <p>{decisionGate.message || "The CURB-65 score is unavailable. A clinician must review the assessment."}</p>
            </>}
          </div>
          {showXrayButton && (
            <button className="secondary-button pr-button-secondary" onClick={() => navigate("/xray-analysis", {
              state: { patient, assessment, clinicalPrediction: savedPrediction },
            })}>
              Continue to X-ray <span aria-hidden="true">→</span>
            </button>
          )}
        </section>

        <section className="assessment-summary-card pr-panel">
          <div className="pr-section-heading">
            <div>
              <span className="pr-overline">SOURCE DATA</span>
              <h2>Assessment summary</h2>
              <p>Recorded clinical information used in this assessment.</p>
            </div>
            <span className="pr-threshold-tag">Assessment #{assessment.id}</span>
          </div>
          <div className="summary-grid pr-summary-grid">
            <div><label>Symptoms</label><p>{symptoms.join(", ") || "None reported"}</p></div>
            <div><label>Temperature</label><p>{formatValue(assessment.temperature, " °C")}</p></div>
            <div><label>Heart rate</label><p>{formatValue(assessment.heart_rate, " bpm")}</p></div>
            <div><label>Respiratory rate</label><p>{formatValue(assessment.respiratory_rate, " /min")}</p></div>
            <div><label>Blood pressure</label><p>{assessment.systolic_bp != null && assessment.diastolic_bp != null ? `${assessment.systolic_bp}/${assessment.diastolic_bp} mmHg` : "—"}</p></div>
            <div><label>Urea</label><p>{formatValue(assessment.urea, " mmol/L")}</p></div>
            <div><label>Oxygen saturation</label><p>{formatValue(assessment.oxygen_saturation, "%")}</p></div>
            <div><label>ED acuity</label><p>{assessment.ed_acuity ?? features.ed_acuity ?? "Not available"}</p></div>
          </div>
        </section>

        <section className="assessment-summary-card pr-panel">
          <div className="pr-section-heading">
            <div>
              <span className="pr-overline">PREDICTION SERVICE</span>
              <h2>Model information</h2>
              <p>Metadata returned by the XGBoost prediction service.</p>
            </div>
          </div>
          <div className="summary-grid pr-summary-grid">
            <div><label>Prediction target</label><p>{model1.target || "In-hospital mortality"}</p></div>
            <div><label>Model</label><p>XGBoost</p></div>
            <div><label>Model oxygen saturation feature</label><p>{formatValue(features.oxygen_saturation, "%")}</p></div>
            <div><label>Model ED acuity feature</label><p>{features.ed_acuity ?? "Not available"}</p></div>
            <div><label>SHAP status</label><p>{shapExplanation.status || "Not returned"}</p></div>
            <div><label>Decision path</label><p>{workflowPath}</p></div>
          </div>
        </section>

        <section className="result-disclaimer pr-disclaimer">
          <div className="pr-disclaimer-icon">i</div>
          <div>
            <strong>Clinical decision support notice</strong>
            <p>
              This result supports healthcare professionals and is not a definitive diagnosis. The model's calibration and performance for the intended population must be validated before clinical use. Missing or imputed values may affect predictions. CURB-65 workflow routing does not replace clinician judgment. Do not use model estimates independently to determine treatment, discharge, or imaging decisions.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default PredictionResult;
