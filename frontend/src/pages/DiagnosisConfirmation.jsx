import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import html2pdf from "html2pdf.js";
import { assessmentAPI, patientAPI, xrayAPI } from "../services/api";

const DiagnosisConfirmation = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const reportRef = useRef(null);
  const routeState = location.state || {};

  const reviewedXray = routeState.xrayImage?.data || routeState.xrayImage || null;
  const predictionCandidate = routeState.prediction;
  const reviewedPrediction =
    predictionCandidate?.data?.prediction ||
    predictionCandidate?.data ||
    predictionCandidate?.prediction ||
    predictionCandidate ||
    null;

  const [assessment, setAssessment] = useState(null);
  const [patient, setPatient] = useState(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [diagnosisNotes, setDiagnosisNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imageUrls, setImageUrls] = useState({
    original: null,
    gradcam: null,
    localization: null,
  });
  const [imageLoading, setImageLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadAssessment = async () => {
      try {
        setLoading(true);
        setError("");
        const assessmentResponse = await assessmentAPI.getById(assessmentId);
        const assessmentData = assessmentResponse.data;
        if (cancelled) return;
        setAssessment(assessmentData);

        if (assessmentData.patient) {
          const patientId =
            typeof assessmentData.patient === "object"
              ? assessmentData.patient.id
              : assessmentData.patient;
          const patientResponse = await patientAPI.getById(patientId);
          if (cancelled) return;
          setPatient(patientResponse.data);
        }
        if (assessmentData.confirmed_diagnosis) {
          setDiagnosis(assessmentData.confirmed_diagnosis);
        }
        if (assessmentData.diagnosis_notes) {
          setDiagnosisNotes(assessmentData.diagnosis_notes);
        }
      } catch (err) {
        console.error("Error loading assessment:", err);
        if (!cancelled) {
          setError(
            err.response?.data?.detail ||
            err.response?.data?.error ||
            "Unable to load the clinical assessment."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadAssessment();
    return () => { cancelled = true; };
  }, [assessmentId]);

  useEffect(() => {
    let cancelled = false;
    const createdUrls = [];
    const loadImages = async () => {
      setImageLoading(true);
      const next = { original: null, gradcam: null, localization: null };
      const loadOne = async (request, key, label) => {
        try {
          const response = await request;
          if (!(response.data instanceof Blob)) {
            throw new Error("Image response was not a Blob.");
          }
          const url = URL.createObjectURL(response.data);
          createdUrls.push(url);
          next[key] = url;
        } catch (err) {
          console.error(`Failed to load ${label}:`, err);
        }
      };

      const tasks = [];
      if (reviewedXray?.id) {
        tasks.push(loadOne(
          xrayAPI.getOriginalImage(reviewedXray.id),
          "original",
          "original X-ray"
        ));
      }
      if (reviewedPrediction?.id) {
        tasks.push(loadOne(
          xrayAPI.getGradCAM(reviewedPrediction.id),
          "gradcam",
          "Grad-CAM"
        ));
        if (typeof xrayAPI.getLocalization === "function") {
          tasks.push(loadOne(
            xrayAPI.getLocalization(reviewedPrediction.id),
            "localization",
            "localization image"
          ));
        }
      }
      await Promise.all(tasks);
      if (!cancelled) {
        setImageUrls(next);
        setImageLoading(false);
      } else {
        createdUrls.forEach(URL.revokeObjectURL);
      }
    };
    loadImages();
    return () => {
      cancelled = true;
      createdUrls.forEach(URL.revokeObjectURL);
    };
  }, [reviewedXray?.id, reviewedPrediction?.id]);

  const alreadyConfirmed =
    assessment && assessment.confirmed_diagnosis !== "PENDING";

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!diagnosis) {
      setError("Please select a final diagnosis.");
      return;
    }
    if (!reviewedXray?.id || !reviewedPrediction?.id) {
      setError(
        "The reviewed X-ray and prediction are missing. Return to the X-ray result page and open diagnosis confirmation from there."
      );
      return;
    }
    if (assessment?.confirmed_diagnosis !== "PENDING") {
      setError("This assessment already has a confirmed diagnosis.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");
      const response = await assessmentAPI.confirmDiagnosis(assessmentId, {
        confirmed_diagnosis: diagnosis,
        diagnosis_notes: diagnosisNotes,
        xray_image_id: reviewedXray.id,
        xray_prediction_id: reviewedPrediction.id,
      });
      setAssessment((previous) => ({
        ...previous,
        ...response.data,
        confirmed_diagnosis: response.data.confirmed_diagnosis || diagnosis,
        diagnosis_notes: response.data.diagnosis_notes ?? diagnosisNotes,
      }));
      setSuccess("Diagnosis confirmed successfully.");
    } catch (err) {
      console.error("Diagnosis confirmation failed:", err);
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Unable to confirm the diagnosis. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const downloadPDF = async () => {
    const element = reportRef.current;
    if (!element) {
      alert("Report content is unavailable.");
      return;
    }
    if (!alreadyConfirmed) {
      alert("Please confirm the diagnosis before downloading the report.");
      return;
    }
    const patientName = (patient?.name || "Patient").replace(/[^a-z0-9]/gi, "_");
    const options = {
      margin: [8, 9, 10, 9],
      filename: `PneumoGuard_Report_${patientName}_${assessment.id}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        scrollY: 0,
        windowWidth: 1200,
      },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] },
    };
    try {
      setDownloading(true);
      const images = Array.from(element.querySelectorAll("img"));
      await Promise.all(images.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      }));
      await html2pdf().set(options).from(element).save();
    } catch (err) {
      console.error("PDF download failed:", err);
      alert("Unable to download the report. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <main className="dc-page">
        <div className="dc-state-card">
          <span className="dc-spinner" />
          <strong>Loading assessment</strong>
          <p>Retrieving patient and clinical assessment details.</p>
        </div>
      </main>
    );
  }

  if (error && !assessment) {
    return (
      <main className="dc-page">
        <div className="dc-state-card">
          <div className="dc-state-icon">!</div>
          <p className="dc-eyebrow">PNEUMOGUARD · CLINICAL REVIEW</p>
          <h1>Unable to load diagnosis</h1>
          <p>{error}</p>
          <button type="button" className="dc-primary" onClick={() => navigate("/patients")}>
            Back to patients <span>→</span>
          </button>
        </div>
      </main>
    );
  }

  if (!assessment) {
    return (
      <main className="dc-page">
        <div className="dc-state-card">
          <h1>Assessment not found</h1>
          <button type="button" className="dc-primary" onClick={() => navigate("/patients")}>
            Back to patients <span>→</span>
          </button>
        </div>
      </main>
    );
  }

  const info = [
    ["Patient name", patient?.name || "Not available"],
    ["Patient ID", patient?.patient_id || "Not available"],
    ["Age", patient?.age != null ? `${patient.age} years` : "Not available"],
    ["Assessment ID", `#${assessment.id}`],
  ];
  const clinical = [
    ["CURB-65 score", assessment.curb65_score ?? "Not available"],
    ["Respiratory rate", assessment.respiratory_rate ?? "Not recorded"],
    ["Temperature", assessment.temperature != null ? `${assessment.temperature} °C` : "Not recorded"],
    ["Oxygen saturation", assessment.oxygen_saturation != null ? `${assessment.oxygen_saturation}%` : "Not recorded"],
  ];

  const imageCard = (title, subtitle, key, alt, note) => (
    <section className={`dc-image-card dc-image-${key}`}>
      <div className="dc-image-heading">
        <div>
          <p className="dc-eyebrow">IMAGING REVIEW</p>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <span className="dc-image-badge">Model output</span>
      </div>
      <div className="dc-image-frame">
        {imageLoading ? (
          <div className="dc-image-placeholder"><span className="dc-spinner" />Loading image…</div>
        ) : imageUrls[key] ? (
          <img src={imageUrls[key]} alt={alt} />
        ) : (
          <div className="dc-image-placeholder">
            <span className="dc-placeholder-icon">▧</span>
            <strong>Image unavailable</strong>
            <span>This visualization could not be retrieved for this assessment.</span>
          </div>
        )}
      </div>
      {note && <p className="dc-image-note">{note}</p>}
    </section>
  );

  return (
    <main className="dc-page">
      <div className="dc-shell">
        <header className="dc-header">
          <div>
            <p className="dc-eyebrow">PNEUMOGUARD · CLINICAL WORKFLOW</p>
            <h1>Doctor diagnosis confirmation</h1>
            <p>Review the clinical context and imaging evidence before recording the final diagnosis.</p>
          </div>
          <button type="button" className="dc-back" onClick={() => navigate(-1)}>
            ← Back
          </button>
        </header>

        <section className="dc-patient-banner">
          <div className="dc-avatar">{String(patient?.name || "P").trim().charAt(0).toUpperCase()}</div>
          <div className="dc-patient-copy">
            <p className="dc-eyebrow">PATIENT RECORD</p>
            <h2>{patient?.name || "Patient"}</h2>
            <div className="dc-meta">
              <span>Patient ID <strong>{patient?.patient_id || "N/A"}</strong></span>
              <span>Age <strong>{patient?.age != null ? `${patient.age} years` : "N/A"}</strong></span>
              <span>Assessment <strong>#{assessment.id}</strong></span>
            </div>
          </div>
          <span className={`dc-status ${alreadyConfirmed ? "dc-status-done" : "dc-status-pending"}`}>
            <i />{alreadyConfirmed ? "Diagnosis confirmed" : "Awaiting doctor review"}
          </span>
        </section>

        <div ref={reportRef} className="dc-report">
          <section className="dc-panel">
            <div className="dc-panel-heading">
              <div className="dc-step">01</div>
              <div><h2>Patient information</h2><p>Patient identity and assessment reference.</p></div>
            </div>
            <div className="dc-info-grid">
              {info.map(([label, value]) => (
                <div className="dc-info-item" key={label}>
                  <span>{label}</span><strong>{value}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="dc-panel">
            <div className="dc-panel-heading">
              <div className="dc-step">02</div>
              <div><h2>Clinical assessment summary</h2><p>Recorded clinical indicators for this assessment.</p></div>
            </div>
            <div className="dc-info-grid">
              {clinical.map(([label, value]) => (
                <div className="dc-info-item" key={label}>
                  <span>{label}</span><strong>{value}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="dc-panel">
            <div className="dc-panel-heading">
              <div className="dc-step">03</div>
              <div><h2>Chest X-ray evidence</h2><p>Review the source radiograph and model-generated explainability images.</p></div>
            </div>
            <div className="dc-images-grid">
              {imageCard(
                "Original chest X-ray",
                "Uploaded radiograph used for CNN inference",
                "original",
                "Original uploaded chest X-ray",
                null
              )}
              {imageCard(
                "Grad-CAM heatmap",
                "CNN activation overlay",
                "gradcam",
                "Grad-CAM heatmap overlay",
                "Grad-CAM highlights image regions that influenced model activation. It is not a confirmed lesion map."
              )}
              {imageCard(
                "Activation localization",
                "Approximate high-activation regions",
                "localization",
                "Approximate high activation region localization",
                "This visualization is not a verified pneumonia lesion boundary or medical segmentation."
              )}
            </div>
          </section>

          <section className="dc-panel dc-diagnosis-panel">
            <div className="dc-panel-heading">
              <div className="dc-step">04</div>
              <div><h2>Final clinical diagnosis</h2><p>The treating doctor records the final clinical interpretation.</p></div>
              <span className="dc-required-tag">{alreadyConfirmed ? "Read only" : "Doctor action required"}</span>
            </div>

            {alreadyConfirmed ? (
              <div className="dc-confirmed">
                <div className="dc-confirmed-banner"><span>✓</span><div><strong>Diagnosis successfully confirmed</strong><p>This assessment is already finalized and cannot be submitted again.</p></div></div>
                <div className="dc-confirmed-grid">
                  <div><span>Confirmed diagnosis</span><strong>{assessment.confirmed_diagnosis}</strong></div>
                  <div><span>Confirmed by</span><strong>{assessment.diagnosed_by || "Not available"}</strong></div>
                  <div><span>Confirmation date</span><strong>{assessment.diagnosis_confirmed_at ? new Date(assessment.diagnosis_confirmed_at).toLocaleString() : "Not available"}</strong></div>
                  <div className="dc-notes-readonly"><span>Diagnosis notes</span><p>{assessment.diagnosis_notes || "No notes provided."}</p></div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="dc-form">
                <div className="dc-link-status">
                  <span className="dc-link-icon">↗</span>
                  <div><strong>Reviewed imaging reference</strong><p>X-ray ID: {reviewedXray?.id || "Not available"} <span>·</span> Prediction ID: {reviewedPrediction?.id || "Not available"}</p>
                    {(!reviewedXray?.id || !reviewedPrediction?.id) && <small>Return to the X-ray result page and open diagnosis confirmation from the reviewed result.</small>}
                  </div>
                </div>

                <div className="dc-field">
                  <label htmlFor="diagnosis">Select final diagnosis <i>*</i></label>
                  <select id="diagnosis" value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)} required>
                    <option value="">Choose the doctor's diagnosis</option>
                    <option value="NORMAL">Normal</option>
                    <option value="BACTERIAL">Bacterial Pneumonia</option>
                    <option value="VIRAL">Viral Pneumonia</option>
                    <option value="OTHER">Other</option>
                  </select>
                  <small>Choose the diagnosis based on your clinical assessment, not solely on the AI output.</small>
                </div>

                <div className="dc-field">
                  <label htmlFor="diagnosisNotes">Diagnosis notes <span>Optional</span></label>
                  <textarea id="diagnosisNotes" value={diagnosisNotes} onChange={(event) => setDiagnosisNotes(event.target.value)} placeholder="Record relevant clinical observations, interpretation or supporting notes…" rows={5} />
                </div>

                {error && <div className="dc-alert dc-alert-error"><strong>Unable to confirm</strong><p>{error}</p></div>}
                {success && <div className="dc-alert dc-alert-success"><strong>Confirmation successful</strong><p>{success}</p></div>}

                <div className="dc-form-actions">
                  <button type="button" className="dc-secondary" onClick={() => navigate("/patients")}>Cancel</button>
                  <button type="submit" className="dc-primary" disabled={submitting || !reviewedXray?.id || !reviewedPrediction?.id}>
                    {submitting ? <><span className="dc-button-spinner" /> Confirming…</> : <>Confirm diagnosis <span>→</span></>}
                  </button>
                </div>
              </form>
            )}
          </section>

          <div className="dc-disclaimer"><span>!</span><p><strong>Clinical decision support only.</strong> AI-generated classifications and visual explanations are not standalone diagnoses. The final diagnosis must reflect the treating doctor's clinical assessment.</p></div>
        </div>

        {alreadyConfirmed && (
          <footer className="dc-footer-actions">
            <div><strong>Clinical report ready</strong><p>Download a PDF copy of the confirmed assessment and available imaging evidence.</p></div>
            <div className="dc-footer-buttons">
              <button type="button" className="dc-secondary" onClick={() => navigate("/patients")}>Back to patients</button>
              <button type="button" className="dc-primary" onClick={downloadPDF} disabled={downloading || imageLoading}>
                {downloading ? <><span className="dc-button-spinner" /> Generating PDF…</> : imageLoading ? "Loading report images…" : <>Download PDF report <span>↓</span></>}
              </button>
            </div>
          </footer>
        )}
      </div>
    </main>
  );
};

export default DiagnosisConfirmation;
