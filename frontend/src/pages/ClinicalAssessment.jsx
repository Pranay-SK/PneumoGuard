import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  patientAPI,
  assessmentAPI,
  predictionAPI,
} from "../services/api";

const symptomOptions = [
  { name: "cough", label: "Cough", description: "Persistent or productive cough", icon: "◉" },
  { name: "fever", label: "Fever", description: "Reported or observed fever", icon: "♨" },
  { name: "dyspnea", label: "Dyspnea", description: "Difficulty breathing", icon: "〰" },
  { name: "chest_pain", label: "Chest pain", description: "Chest discomfort or pain", icon: "♡" },
  { name: "sputum", label: "Sputum", description: "Productive sputum", icon: "◌" },
  { name: "confusion", label: "Confusion", description: "New-onset confusion", icon: "✳" },
];

const vitalFields = [
  { name: "temperature", label: "Temperature", placeholder: "37.0", unit: "°C", step: "0.1", hint: "25–45 °C" },
  { name: "heart_rate", label: "Heart rate", placeholder: "72", unit: "bpm", step: "1", hint: "1–300 bpm" },
  { name: "respiratory_rate", label: "Respiratory rate", placeholder: "18", unit: "/min", step: "1", hint: "1–100 /min" },
  { name: "systolic_bp", label: "Systolic BP", placeholder: "120", unit: "mmHg", step: "1", hint: "30–300 mmHg" },
  { name: "diastolic_bp", label: "Diastolic BP", placeholder: "80", unit: "mmHg", step: "1", hint: "10–200 mmHg" },
  { name: "oxygen_saturation", label: "Oxygen saturation (SpO₂)", placeholder: "97", unit: "%", step: "1", hint: "0–100%" },
];

function ClinicalAssessment() {
  const { patientId } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [loadingPatient, setLoadingPatient] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    cough: false,
    fever: false,
    dyspnea: false,
    chest_pain: false,
    sputum: false,
    confusion: false,
    ed_acuity: "",
    temperature: "",
    heart_rate: "",
    respiratory_rate: "",
    systolic_bp: "",
    diastolic_bp: "",
    oxygen_saturation: "",
    urea: "",
    medical_history: "",
  });

  useEffect(() => {
    let cancelled = false;

    const loadPatient = async () => {
      try {
        setLoadingPatient(true);
        setError("");
        const response = await patientAPI.getById(patientId);
        if (!cancelled) setPatient(response.data);
      } catch (err) {
        console.error("Unable to load patient:", err);
        if (!cancelled) setError("Unable to load patient information.");
      } finally {
        if (!cancelled) setLoadingPatient(false);
      }
    };

    loadPatient();
    return () => {
      cancelled = true;
    };
  }, [patientId]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateClinicalInputs = () => {
    const numericFields = [
      { key: "temperature", label: "Temperature", min: 25, max: 45, unit: "°C" },
      { key: "heart_rate", label: "Heart rate", min: 1, max: 300, unit: "bpm" },
      { key: "respiratory_rate", label: "Respiratory rate", min: 1, max: 100, unit: "/min" },
      { key: "systolic_bp", label: "Systolic blood pressure", min: 30, max: 300, unit: "mmHg" },
      { key: "diastolic_bp", label: "Diastolic blood pressure", min: 10, max: 200, unit: "mmHg" },
      { key: "oxygen_saturation", label: "Oxygen saturation", min: 0, max: 100, unit: "%" },
      { key: "urea", label: "Blood urea", min: 0, max: 100, unit: "mmol/L" },
    ];

    for (const field of numericFields) {
      const rawValue = formData[field.key];
      if (rawValue === "") continue;
      const value = Number(rawValue);
      if (!Number.isFinite(value) || value < field.min || value > field.max) {
        return `${field.label} must be between ${field.min} and ${field.max} ${field.unit}.`;
      }
    }

    if (
      formData.systolic_bp !== "" &&
      formData.diastolic_bp !== "" &&
      Number(formData.systolic_bp) <= Number(formData.diastolic_bp)
    ) {
      return "Systolic blood pressure must be greater than diastolic blood pressure.";
    }

    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!patient) {
      setError("Patient information is unavailable. Please reload the page.");
      return;
    }

    const validationError = validateClinicalInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    const toNumberOrNull = (value) => (value === "" ? null : Number(value));

    try {
      const assessmentData = {
        patient: Number(patientId),
        cough: formData.cough,
        fever: formData.fever,
        dyspnea: formData.dyspnea,
        chest_pain: formData.chest_pain,
        sputum: formData.sputum,
        confusion: formData.confusion,
        ed_acuity: toNumberOrNull(formData.ed_acuity),
        temperature: toNumberOrNull(formData.temperature),
        heart_rate: toNumberOrNull(formData.heart_rate),
        respiratory_rate: toNumberOrNull(formData.respiratory_rate),
        systolic_bp: toNumberOrNull(formData.systolic_bp),
        diastolic_bp: toNumberOrNull(formData.diastolic_bp),
        oxygen_saturation: toNumberOrNull(formData.oxygen_saturation),
        urea: toNumberOrNull(formData.urea),
        medical_history: formData.medical_history,
      };

      const assessmentResponse = await assessmentAPI.create(assessmentData);
      const assessment = assessmentResponse.data;
      const predictionResponse = await predictionAPI.clinical(assessment.id);
      const predictionData = predictionResponse.data;

      navigate("/prediction-result", {
        state: { patient, assessment, prediction: predictionData },
      });
    } catch (err) {
      console.error("Assessment submission failed:", err);
      const responseData = err.response?.data;
      if (responseData) {
        setError(
          typeof responseData === "string"
            ? responseData
            : JSON.stringify(responseData)
        );
      } else {
        setError(
          "Unable to save the assessment or run Model 1. Check that Django is running and the API is reachable."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const selectedSymptoms = symptomOptions.filter(({ name }) => formData[name]).length;
  const completedVitals = vitalFields.filter(({ name }) => formData[name] !== "").length
    + (formData.ed_acuity !== "" ? 1 : 0)
    + (formData.urea !== "" ? 1 : 0);

  if (loadingPatient) {
    return (
      <div className="page ca-page">
        <div className="ca-loading"><span className="ca-spinner" /> Loading patient information...</div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="page ca-page">
        <div className="ca-empty-state">
          <div className="ca-empty-icon">!</div>
          <h2>Patient unavailable</h2>
          <p>{error || "Patient could not be found."}</p>
          <button type="button" className="secondary-button" onClick={() => navigate("/patients")}>← Back to patients</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page ca-page">
      <div className="ca-topline">
        <div>
          <div className="ca-eyebrow"><span className="ca-eyebrow-dot" /> CLINICAL WORKSPACE</div>
          <h1>Clinical assessment</h1>
          <p className="ca-subtitle">Capture patient findings to support an AI-assisted clinical review.</p>
        </div>
        <button type="button" className="secondary-button ca-back-button" onClick={() => navigate("/patients")}>← Patients</button>
      </div>

      <section className="ca-patient-strip">
        <div className="ca-patient-avatar">{patient.name?.charAt(0)?.toUpperCase() || "P"}</div>
        <div className="ca-patient-details">
          <span className="ca-overline">ASSESSING PATIENT</span>
          <h2>{patient.name}</h2>
          <div className="ca-patient-meta">
            <span><small>Patient ID</small><strong>{patient.patient_id ?? patient.id}</strong></span>
            <span><small>Age</small><strong>{patient.age ?? "—"}</strong></span>
            <span><small>Gender</small><strong>{patient.gender === "M" ? "Male" : patient.gender === "F" ? "Female" : patient.gender || "—"}</strong></span>
          </div>
        </div>
        <div className="ca-status-pill"><span /> New assessment</div>
      </section>

      <div className="ca-progress-row">
        <div>
          <span className="ca-overline">ASSESSMENT COMPLETION</span>
          <strong>{selectedSymptoms} symptoms selected <i>·</i> {completedVitals} measurements entered</strong>
        </div>
        <div className="ca-progress-track"><span style={{ width: `${Math.round(((selectedSymptoms + completedVitals) / 16) * 100)}%` }} /></div>
      </div>

      {error && <div className="error-message ca-error" role="alert">⚠ {error}</div>}

      <form onSubmit={handleSubmit} noValidate className="ca-form">
        <section className="assessment-card ca-card">
          <div className="ca-section-heading">
            <div className="ca-section-index">01</div>
            <div className="ca-section-title">
              <span className="ca-overline">PATIENT PRESENTATION</span>
              <h2>Symptoms</h2>
              <p>Select all symptoms currently reported or observed.</p>
            </div>
            <span className="ca-count">{selectedSymptoms} / 6 selected</span>
          </div>
          <div className="ca-symptom-grid">
            {symptomOptions.map(({ name, label, description, icon }) => (
              <label className={`ca-symptom-option ${formData[name] ? "is-selected" : ""}`} key={name}>
                <input type="checkbox" name={name} checked={formData[name]} onChange={handleChange} />
                <span className="ca-symptom-icon" aria-hidden="true">{icon}</span>
                <span className="ca-symptom-copy"><strong>{label}</strong><small>{description}</small></span>
                <span className="ca-symptom-check" aria-hidden="true">✓</span>
              </label>
            ))}
          </div>
        </section>

        <section className="assessment-card ca-card">
          <div className="ca-section-heading">
            <div className="ca-section-index">02</div>
            <div className="ca-section-title">
              <span className="ca-overline">OBSERVATIONS</span>
              <h2>Vital signs</h2>
              <p>Enter measured values where available. All fields are optional.</p>
            </div>
            <span className="ca-section-symbol">⌁</span>
          </div>
          <div className="ca-field-grid">
            {vitalFields.map((field) => (
              <div className="clinical-field ca-field" key={field.name}>
                <label htmlFor={field.name}>{field.label}</label>
                <div className="ca-input-wrap">
                  <input
                    id={field.name}
                    type="number"
                    step={field.step}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                  />
                  <span>{field.unit}</span>
                </div>
                <small className="ca-field-hint">{field.hint}</small>
              </div>
            ))}
            <div className="clinical-field ca-field">
              <label htmlFor="ed_acuity">Emergency department acuity</label>
              <div className="ca-input-wrap">
                <input id="ed_acuity" type="number" step="1" name="ed_acuity" value={formData.ed_acuity} onChange={handleChange} placeholder="Enter if available" />
                <span>Score</span>
              </div>
              <small className="ca-field-hint">Optional · Leave blank if unavailable</small>
            </div>
          </div>
        </section>

        <section className="assessment-card ca-card">
          <div className="ca-section-heading">
            <div className="ca-section-index">03</div>
            <div className="ca-section-title">
              <span className="ca-overline">LABORATORY DATA</span>
              <h2>Blood urea</h2>
              <p>Add the available laboratory measurement.</p>
            </div>
            <span className="ca-section-symbol">⌬</span>
          </div>
          <div className="ca-lab-grid">
            <div className="clinical-field ca-field">
              <label htmlFor="urea">Blood urea</label>
              <div className="ca-input-wrap">
                <input id="urea" type="number" step="0.1" name="urea" value={formData.urea} onChange={handleChange} placeholder="5.0" />
                <span>mmol/L</span>
              </div>
              <small className="ca-field-hint">Optional · Confirm units match the backend and trained model</small>
            </div>
            <div className="ca-lab-note"><span>i</span><p>Only enter a value from a verified laboratory result. Leave this field blank when the measurement is unavailable.</p></div>
          </div>
        </section>

        <section className="assessment-card ca-card">
          <div className="ca-section-heading">
            <div className="ca-section-index">04</div>
            <div className="ca-section-title">
              <span className="ca-overline">CLINICAL CONTEXT</span>
              <h2>Medical history & notes</h2>
              <p>Include relevant background information for the clinical record.</p>
            </div>
            <span className="ca-section-symbol">▤</span>
          </div>
          <div className="clinical-field ca-notes-field">
            <label htmlFor="medical_history">Medical history and observations</label>
            <textarea id="medical_history" name="medical_history" value={formData.medical_history} onChange={handleChange} rows="5" placeholder="Relevant conditions, medications, allergies, or other clinical observations..." />
            <small className="ca-field-hint">Document relevant context; avoid entering information that has not been clinically verified.</small>
          </div>
        </section>

        <aside className="ca-ai-notice">
          <div className="ca-ai-mark">✦</div>
          <div>
            <strong>AI-assisted clinical decision support</strong>
            <p>On submission, PneumoGuard saves this assessment and requests a prediction from Model 1. Model output is decision support only—not a definitive diagnosis or a substitute for professional clinical judgement.</p>
          </div>
          <span className="ca-ai-tag">MODEL 1</span>
        </aside>

        <div className="assessment-footer ca-footer">
          <div className="ca-footer-caption"><span className="ca-secure-mark">✓</span> Review entered values before submitting</div>
          <div className="ca-footer-actions">
            <button type="button" className="secondary-button" onClick={() => navigate("/patients")} disabled={submitting}>Cancel</button>
            <button type="submit" className="primary-button assessment-submit ca-submit" disabled={submitting}>
              {submitting ? <><span className="ca-button-spinner" /> Running assessment...</> : <>Save & run assessment <span>→</span></>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ClinicalAssessment;
