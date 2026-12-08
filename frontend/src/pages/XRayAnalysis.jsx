import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { xrayAPI } from "../services/api";

function XRayAnalysis() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    patient,
    assessment,
    clinicalPrediction,
  } = location.state || {};

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [processingStatus, setProcessingStatus] = useState("");

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  if (!patient || !assessment) {
    return (
      <div className="page xa-page">
        <section className="xa-empty-state">
          <div className="xa-empty-icon">!</div>
          <span className="xa-eyebrow">CHEST X-RAY WORKSPACE</span>
          <h1>Patient assessment is missing</h1>
          <p>Open X-ray analysis from a completed clinical assessment to continue.</p>
          <button className="primary-button xa-primary-button" onClick={() => navigate("/patients")}>
            Go to Patients <span aria-hidden="true">→</span>
          </button>
        </section>
      </div>
    );
  }

  // Upload the selected image and automatically run CNN prediction.
  const processXray = async (selectedFile) => {
    if (loading) return;

    setLoading(true);
    setError("");
    setProcessingStatus("Uploading chest X-ray...");

    try {
      const formData = new FormData();
      formData.append("patient", patient.id);
      formData.append("image", selectedFile);

      // 1. Upload image.
      const uploadResponse = await xrayAPI.upload(formData);
      const xrayImage = uploadResponse.data;

      setProcessingStatus("X-ray uploaded. Running pneumonia classification...");

      // 2. Automatically run CNN prediction.
      const predictionResponse = await xrayAPI.predict(xrayImage.id);
      const prediction = predictionResponse.data;

      setProcessingStatus("Analysis completed.");

      // 3. Navigate to results.
      navigate("/xray-result", {
        state: {
          patient,
          assessment,
          clinicalPrediction,
          xrayImage,
          prediction,
        },
      });
    } catch (err) {
      console.error("X-ray processing error:", err);
      setProcessingStatus("");

      if (err.response?.data) {
        const responseData = err.response.data;
        setError(
          typeof responseData === "object"
            ? JSON.stringify(responseData)
            : responseData
        );
      } else {
        setError(
          err.message ||
          "Unable to analyze the X-ray. Please check the Django server."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Validate the file before starting automatic upload and prediction.
  const handleSelectedFile = async (selectedFile) => {
    if (!selectedFile) return;

    if (!["image/jpeg", "image/png"].includes(selectedFile.type)) {
      setError("Please select a JPG, JPEG or PNG image.");
      return;
    }

    if (selectedFile.size === 0) {
      setError("The selected image is empty.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Image size must not exceed 10 MB.");
      return;
    }

    if (loading) return;

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setError("");

    // Automatically upload and predict.
    await processXray(selectedFile);
  };

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      await handleSelectedFile(selectedFile);
    }

    // Allow selecting the same file again.
    event.target.value = "";
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    if (loading) return;

    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
      await handleSelectedFile(droppedFile);
    }
  };

  const patientIdentifier = patient.patient_id ?? patient.id ?? "—";

  return (
    <div className="page xa-page">
      <header className="xa-page-heading">
        <div>
          <span className="xa-eyebrow">PNEUMOGUARD / IMAGING WORKSPACE</span>
          <h1>Chest X-ray analysis</h1>
          <p>Upload a chest radiograph to run automatic AI-assisted pneumonia classification.</p>
        </div>
        <button
          className="secondary-button xa-secondary-button"
          disabled={loading}
          onClick={() =>
            navigate("/prediction-result", {
              state: {
                patient,
                assessment,
                prediction: {
                  prediction: clinicalPrediction,
                  xray_required: true,
                },
              },
            })
          }
        >
          <span aria-hidden="true">←</span> Clinical result
        </button>
      </header>

      <section className="patient-banner xa-patient-banner">
        <div className="xa-patient-identity">
          <div className="patient-avatar xa-avatar">
            {patient.name?.charAt(0)?.toUpperCase() || "P"}
          </div>
          <div className="patient-banner-info">
            <span className="xa-overline">PATIENT RECORD</span>
            <h2>{patient.name || "Unknown patient"}</h2>
            <div className="patient-meta xa-patient-meta">
              <span>Patient ID <strong>{patientIdentifier}</strong></span>
              <span>Age <strong>{patient.age ?? "—"}</strong></span>
              <span>Clinical risk <strong>{clinicalPrediction?.severity_level || "—"}</strong></span>
            </div>
          </div>
        </div>
        <div className="xa-model-chip">
          <span className="xa-model-dot" />
          Model 2 <b>·</b> CNN
        </div>
      </section>

      {error && (
        <div className="error-message xa-error" role="alert">
          <span className="xa-error-icon">!</span>
          <div>
            <strong>Analysis could not be completed</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      <div className="xa-workspace-grid">
        <section className="xray-card xa-upload-card">
          <div className="xa-card-heading">
            <div>
              <span className="xa-overline">IMAGE INPUT</span>
              <h2>Upload chest X-ray</h2>
              <p>Select a frontal chest radiograph for automated processing.</p>
            </div>
            <div className="xa-upload-symbol">＋</div>
          </div>

          {!preview ? (
            <label
              className={`xray-dropzone xa-dropzone ${loading ? "is-disabled" : ""}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                disabled={loading}
              />
              <div className="xa-upload-illustration">
                <span>↑</span>
              </div>
              <h3>Drop your X-ray image here</h3>
              <p>or <strong>browse files</strong> from your computer</p>
              <div className="xa-file-format-tags">
                <span>JPG</span>
                <span>JPEG</span>
                <span>PNG</span>
                <span>MAX 10 MB</span>
              </div>
            </label>
          ) : (
            <div className="xray-preview-area xa-preview-area">
              <div className="xa-preview-toolbar">
                <div>
                  <span className="xa-preview-status-dot" />
                  <strong>Selected image</strong>
                </div>
                <span>Preview</span>
              </div>
              <div className="xray-preview xa-preview">
                <img src={preview} alt="Selected chest X-ray preview" />
              </div>
              <div className="file-information xa-file-information">
                <div className="xa-file-icon">▧</div>
                <div className="xa-file-details">
                  <strong>{file?.name}</strong>
                  <span>{file ? (file.size / 1024 / 1024).toFixed(2) : "0.00"} MB · Image selected</span>
                </div>
                <span className="xa-file-check">✓</span>
              </div>
            </div>
          )}

          <div className="xa-upload-footnote">
            <span>ⓘ</span>
            <p>Only JPG, JPEG and PNG files are accepted. Maximum file size is 10 MB.</p>
          </div>
        </section>

        <aside className="xa-side-column">
          <section className="cnn-info-card xa-model-card">
            <div className="xa-model-heading">
              <div className="xa-ai-icon">✦</div>
              <div>
                <span className="xa-side-label">PNEUMOGUARD · MODEL 2</span>
                <h3>CNN chest X-ray classification</h3>
              </div>
            </div>
            <p className="xa-model-description">
              The uploaded chest radiograph is passed to the PneumoGuard convolutional neural network (CNN).
              The model predicts one of three image classes:
            </p>
            <div className="xa-class-list">
              <div><span className="xa-class-dot xa-dot-normal" /><span><strong>Normal</strong><small>No pneumonia pattern predicted</small></span></div>
              <div><span className="xa-class-dot xa-dot-bacterial" /><span><strong>Bacterial pneumonia</strong><small>Bacterial-pneumonia class predicted</small></span></div>
              <div><span className="xa-class-dot xa-dot-viral" /><span><strong>Viral pneumonia</strong><small>Viral-pneumonia class predicted</small></span></div>
            </div>
            <div className="xa-model-footnote">
              <strong>Clinical use:</strong> This is an AI-assisted screening output, not a standalone diagnosis.
              A qualified clinician must review the image and interpret the result alongside the patient's clinical findings.
            </div>
          </section>

          <section className={`xa-process-card ${loading ? "is-processing" : ""}`}>
            <div className="xa-process-heading">
              <div className="xa-process-icon">{loading ? <span className="xa-spinner" /> : "◎"}</div>
              <div>
                <span className="xa-overline">PROCESS STATUS</span>
                <h3>{loading ? "AI analysis in progress" : "Ready for image input"}</h3>
              </div>
            </div>
            <p>
              {loading
                ? processingStatus
                : "Choose an eligible image to start upload and prediction automatically."}
            </p>
            {loading && (
              <div className="xa-processing-track">
                <span />
              </div>
            )}
            <div className="xa-process-steps">
              <div className={loading ? "is-active" : ""}><span>1</span> Upload image</div>
              <div className={loading && processingStatus.includes("Running") ? "is-active" : ""}><span>2</span> Run CNN prediction</div>
              <div><span>3</span> View analysis result</div>
            </div>
            {loading && <small>Please wait. Do not close this page.</small>}
          </section>
        </aside>
      </div>

      {error && !loading && (
        <div className="xa-retry-row">
          <button
            className="primary-button xa-primary-button"
            onClick={() => file && processXray(file)}
            disabled={!file}
          >
            Retry analysis <span aria-hidden="true">↻</span>
          </button>
        </div>
      )}

      <footer className="assessment-footer xa-footer">
        <div className="xa-footer-note">
          <span>🔒</span>
          <p>Patient imaging is processed through the PneumoGuard clinical workflow.</p>
        </div>
        <button
          type="button"
          className="secondary-button xa-secondary-button"
          disabled={loading}
          onClick={() => navigate("/patients")}
        >
          Cancel
        </button>
      </footer>
    </div>
  );
}

export default XRayAnalysis;
