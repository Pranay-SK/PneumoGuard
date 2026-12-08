import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { patientAPI } from "../services/api";

function PatientRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "M",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const getErrorMessage = (data) => {
    if (!data) return "Unable to register patient. Please check the Django server.";
    if (typeof data === "string") return data;
    if (data.detail) return data.detail;
    if (data.error) return data.error;

    return Object.entries(data)
      .map(([field, messages]) => {
        const readableField = field === "non_field_errors"
          ? "Registration"
          : field.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
        const text = Array.isArray(messages) ? messages.join(", ") : String(messages);
        return `${readableField}: ${text}`;
      })
      .join(" • ") || "Unable to register patient. Please try again.";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = {
        name: formData.name.trim(),
        age: Number(formData.age),
        gender: formData.gender,
        phone: formData.phone.trim(),
      };

      // Django generates patient_id automatically.
      const response = await patientAPI.create(data);
      const patient = response.data;
      navigate(`/patients/${patient.id}`);
    } catch (err) {
      console.error("Patient registration error:", err.response?.data || err.message);
      setError(getErrorMessage(err.response?.data));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page pg-register-page">
      <div className="pg-register-heading">
        <div>
          <div className="pg-register-eyebrow">
            <span className="pg-register-eyebrow-dot" />
            PATIENT MANAGEMENT
          </div>
          <h1>Register a patient</h1>
          <p>Create a secure patient record to begin clinical assessment and X-ray analysis.</p>
        </div>
        <button
          type="button"
          className="pg-register-back"
          onClick={() => navigate("/patients")}
          disabled={loading}
        >
          <span aria-hidden="true">←</span> Back to patients
        </button>
      </div>

      <div className="pg-register-layout">
        <section className="pg-register-main-card">
          <div className="pg-register-card-heading">
            <div className="pg-register-heading-icon" aria-hidden="true">♙</div>
            <div>
              <h2>Patient information</h2>
              <p>Enter the patient's basic demographic details.</p>
            </div>
            <span className="pg-register-step">STEP 01 <b>•</b> PROFILE</span>
          </div>

          {error && (
            <div className="pg-register-error" role="alert">
              <span className="pg-register-error-icon" aria-hidden="true">!</span>
              <div>
                <strong>Registration unsuccessful</strong>
                <p>{error}</p>
              </div>
              <button type="button" aria-label="Dismiss error" onClick={() => setError("")}>×</button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="pg-register-section-label">
              <span>01</span> BASIC DETAILS
            </div>

            <div className="pg-register-field-grid">
              <div className="pg-register-field pg-register-field-full">
                <label htmlFor="patient-name">Full name <span>*</span></label>
                <div className="pg-register-input-wrap">
                  <span className="pg-register-input-icon" aria-hidden="true">♙</span>
                  <input
                    id="patient-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter patient's full name"
                    maxLength={255}
                    autoComplete="name"
                    required
                    disabled={loading}
                  />
                </div>
                <small>Use the patient's name as recorded in their official documents.</small>
              </div>

              <div className="pg-register-field">
                <label htmlFor="patient-age">Age <span>*</span></label>
                <div className="pg-register-input-wrap">
                  <span className="pg-register-input-icon" aria-hidden="true">◷</span>
                  <input
                    id="patient-age"
                    type="number"
                    name="age"
                    min="0"
                    max="120"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Enter age"
                    required
                    disabled={loading}
                  />
                  <span className="pg-register-input-suffix">years</span>
                </div>
                <small>Enter a value between 0 and 120.</small>
              </div>

              <div className="pg-register-field">
                <label htmlFor="patient-phone">Phone number <span className="pg-register-optional">(optional)</span></label>
                <div className="pg-register-input-wrap">
                  <span className="pg-register-input-icon" aria-hidden="true">⌕</span>
                  <input
                    id="patient-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter contact number"
                    autoComplete="tel"
                    disabled={loading}
                  />
                </div>
                <small>Contact number for patient-related communication.</small>
              </div>
            </div>

            <div className="pg-register-section-label pg-register-gender-label">
              <span>02</span> GENDER <i>*</i>
            </div>
            <div className="pg-register-gender-options" role="radiogroup" aria-label="Patient gender">
              {[
                { value: "M", label: "Male", symbol: "♂" },
                { value: "F", label: "Female", symbol: "♀" },
                { value: "O", label: "Other", symbol: "⚧" },
              ].map((option) => (
                <label
                  className={`pg-register-gender-option ${formData.gender === option.value ? "selected" : ""}`}
                  key={option.value}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={option.value}
                    checked={formData.gender === option.value}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <span className="pg-register-gender-symbol" aria-hidden="true">{option.symbol}</span>
                  <span>{option.label}</span>
                  <span className="pg-register-radio-indicator" />
                </label>
              ))}
            </div>

            <div className="pg-register-id-note">
              <span className="pg-register-id-icon" aria-hidden="true">✧</span>
              <div>
                <strong>Patient ID generated automatically</strong>
                <p>A unique patient identifier will be assigned by PneumoGuard after successful registration.</p>
              </div>
              <span className="pg-register-auto-tag">AUTO</span>
            </div>

            <div className="pg-register-form-footer">
              <p><span>*</span> Required fields</p>
              <div>
                <button
                  type="button"
                  className="pg-register-cancel"
                  onClick={() => navigate("/patients")}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button type="submit" className="pg-register-submit" disabled={loading}>
                  {loading ? (
                    <><span className="pg-register-button-spinner" /> Registering...</>
                  ) : (
                    <>Register patient <span aria-hidden="true">→</span></>
                  )}
                </button>
              </div>
            </div>
          </form>
        </section>

        <aside className="pg-register-side">
          <div className="pg-register-side-card pg-register-workflow-card">
            <div className="pg-register-side-icon">✦</div>
            <span className="pg-register-side-kicker">PNEUMOGUARD WORKFLOW</span>
            <h3>One patient record.<br />A clearer clinical workflow.</h3>
            <p>After registration, you can continue to the patient's record and start the appropriate clinical assessment or chest X-ray analysis.</p>
            <div className="pg-register-workflow-steps">
              <div className="pg-register-workflow-step active">
                <span>1</span><div><strong>Register patient</strong><small>Capture basic details</small></div><b>Current</b>
              </div>
              <div className="pg-register-workflow-line" />
              <div className="pg-register-workflow-step">
                <span>2</span><div><strong>Clinical assessment</strong><small>Record clinical observations</small></div>
              </div>
              <div className="pg-register-workflow-line" />
              <div className="pg-register-workflow-step">
                <span>3</span><div><strong>X-ray analysis</strong><small>Review AI-assisted findings</small></div>
              </div>
            </div>
          </div>

          <div className="pg-register-side-card pg-register-privacy-card">
            <span className="pg-register-privacy-icon">⌑</span>
            <div>
              <strong>Patient data matters</strong>
              <p>Enter accurate information and follow your institution's patient privacy and data-handling procedures.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default PatientRegister;
