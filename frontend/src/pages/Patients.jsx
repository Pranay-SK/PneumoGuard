import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { patientAPI, xrayAPI } from "../services/api";
import "./Patients.css";

function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");

  // Selected patient's protected X-ray history.
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [xrayHistory, setXrayHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [totalXrays, setTotalXrays] = useState(0);
  const [imageUrls, setImageUrls] = useState({});
  const [imagesLoading, setImagesLoading] = useState(false);

  const navigate = useNavigate();

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await patientAPI.getAll();
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];
      setPatients(data);
    } catch (err) {
      console.error("Failed to load patients:", err);
      setError("Unable to load patients. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return patients.filter((patient) => {
      const matchesSearch =
        !query ||
        [patient.name, patient.patient_id, patient.phone, patient.gender]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      const gender = String(patient.gender || "").toUpperCase();
      const matchesGender =
        genderFilter === "all" ||
        (genderFilter === "male" && gender === "M") ||
        (genderFilter === "female" && gender === "F") ||
        (genderFilter === "other" && gender !== "M" && gender !== "F");
      return matchesSearch && matchesGender;
    });
  }, [patients, search, genderFilter]);

  // Load protected image BLOBs through the authenticated API client.
  useEffect(() => {
    let cancelled = false;
    const createdUrls = [];

    const loadHistoryImages = async () => {
      if (xrayHistory.length === 0) {
        setImageUrls({});
        setImagesLoading(false);
        return;
      }

      setImagesLoading(true);
      const entries = await Promise.all(
        xrayHistory.map(async (xray) => {
          const urls = { original: null, gradcam: null };
          try {
            const response = await xrayAPI.getOriginalImage(xray.id);
            urls.original = URL.createObjectURL(response.data);
            createdUrls.push(urls.original);
          } catch (err) {
            console.error(
              `Failed to load original X-ray ${xray.id}:`,
              err.response?.data || err.message
            );
          }

          if (xray.prediction?.id && xray.prediction?.heatmap_url) {
            try {
              const response = await xrayAPI.getGradCAM(xray.prediction.id);
              urls.gradcam = URL.createObjectURL(response.data);
              createdUrls.push(urls.gradcam);
            } catch (err) {
              console.error(
                `Failed to load Grad-CAM for X-ray ${xray.id}:`,
                err.response?.data || err.message
              );
            }
          }
          return [xray.id, urls];
        })
      );

      if (!cancelled) {
        setImageUrls(Object.fromEntries(entries));
        setImagesLoading(false);
      } else {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
      }
    };

    loadHistoryImages();
    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [xrayHistory]);

  const fetchXRayHistory = async (patient) => {
    try {
      setSelectedPatient(patient);
      setXrayHistory([]);
      setImageUrls({});
      setTotalXrays(0);
      setHistoryError("");
      setHistoryLoading(true);

      const response = await patientAPI.getXRayHistory(patient.id);
      setXrayHistory(response.data?.xray_history || []);
      setTotalXrays(response.data?.total_xrays || 0);
    } catch (err) {
      console.error("X-RAY HISTORY ERROR:", err.response?.data || err.message);
      setHistoryError(
        err.response?.data?.detail ||
          err.response?.data?.error ||
          "Unable to load this patient's X-ray history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const closeHistory = () => {
    setSelectedPatient(null);
    setXrayHistory([]);
    setImageUrls({});
    setHistoryError("");
    setTotalXrays(0);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this patient?"
    );
    if (!confirmed) return;

    try {
      await patientAPI.delete(id);
      if (selectedPatient?.id === id) closeHistory();
      await loadPatients();
    } catch (err) {
      console.error("Delete failed:", err);
      window.alert("Failed to delete patient.");
    }
  };

  const maleCount = patients.filter(
    (patient) => String(patient.gender || "").toUpperCase() === "M"
  ).length;
  const femaleCount = patients.filter(
    (patient) => String(patient.gender || "").toUpperCase() === "F"
  ).length;
  const otherCount = patients.length - maleCount - femaleCount;

  const formatGender = (gender) => {
    if (gender === "M") return "Male";
    if (gender === "F") return "Female";
    return gender || "Other";
  };

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Date unavailable";

  const getInitials = (name) =>
    String(name || "P")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const getConfidence = (value) => {
    const confidence = Number(value);
    if (!Number.isFinite(confidence)) return "N/A";
    return `${(confidence <= 1 ? confidence * 100 : confidence).toFixed(2)}%`;
  };

  return (
    <div className="patients-page">
      <div className="patients-page-heading">
        <div>
          <div className="patients-eyebrow">
            <span className="patients-eyebrow-dot" />
            PATIENT MANAGEMENT
          </div>
          <h1>Patients</h1>
          <p>Manage patient records and access their clinical history.</p>
        </div>
        <Link to="/patients/register" className="primary-button patients-add-button">
          <span aria-hidden="true">＋</span> Register Patient
        </Link>
      </div>

      {error && (
        <div className="patients-alert" role="alert">
          <span>!</span>
          <div>{error}</div>
          <button type="button" onClick={loadPatients}>Retry</button>
        </div>
      )}

      <div className="patients-overview">
        <div className="patients-overview-card patients-overview-primary">
          <div className="patients-overview-icon">♙</div>
          <div>
            <span>Total registered patients</span>
            <strong>{loading ? "—" : patients.length.toLocaleString("en-IN")}</strong>
            <small>Patient records in your workspace</small>
          </div>
        </div>
        <div className="patients-overview-card">
          <div className="patients-overview-icon patients-icon-blue">♂</div>
          <div>
            <span>Male patients</span>
            <strong>{loading ? "—" : maleCount}</strong>
            <small>Based on recorded gender</small>
          </div>
        </div>
        <div className="patients-overview-card">
          <div className="patients-overview-icon patients-icon-purple">♀</div>
          <div>
            <span>Female patients</span>
            <strong>{loading ? "—" : femaleCount}</strong>
            <small>Based on recorded gender</small>
          </div>
        </div>
        <div className="patients-overview-card">
          <div className="patients-overview-icon patients-icon-amber">＋</div>
          <div>
            <span>Other / unspecified</span>
            <strong>{loading ? "—" : otherCount}</strong>
            <small>Other or missing gender value</small>
          </div>
        </div>
      </div>

      <section className="patients-directory-panel">
        <div className="patients-directory-header">
          <div>
            <h2>Patient directory</h2>
            <p>Search, review and manage registered patient records.</p>
          </div>
          <span className="patients-record-count">
            {loading ? "Loading…" : `${filteredPatients.length} of ${patients.length} records`}
          </span>
        </div>

        <div className="patients-toolbar">
          <label className="patients-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by patient name, ID, phone or gender"
              aria-label="Search patients"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                ×
              </button>
            )}
          </label>
          <label className="patients-filter">
            <span>Gender</span>
            <select
              value={genderFilter}
              onChange={(event) => setGenderFilter(event.target.value)}
              aria-label="Filter patients by gender"
            >
              <option value="all">All patients</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other / unspecified</option>
            </select>
          </label>
        </div>

        {loading ? (
          <div className="patients-loading">
            <span className="patients-spinner" />
            <strong>Loading patient records</strong>
            <p>Retrieving your registered patients…</p>
          </div>
        ) : error ? null : patients.length === 0 ? (
          <div className="patients-empty">
            <div className="patients-empty-icon">♙</div>
            <h3>Your patient directory is ready</h3>
            <p>Register your first patient to begin a clinical assessment and build their history.</p>
            <Link to="/patients/register" className="primary-button">＋ Register first patient</Link>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="patients-empty patients-empty-compact">
            <div className="patients-empty-icon">⌕</div>
            <h3>No matching patients</h3>
            <p>Try another search term or change the gender filter.</p>
            <button
              type="button"
              className="patients-secondary-button"
              onClick={() => { setSearch(""); setGenderFilter("all"); }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="patients-table-wrap">
            <table className="patients-directory-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Patient ID</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th className="patients-actions-heading">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td>
                      <div className="patients-person-cell">
                        <span className="patients-person-avatar">{getInitials(patient.name)}</span>
                        <span>
                          <strong>{patient.name || "Unnamed patient"}</strong>
                          <small>Patient record</small>
                        </span>
                      </div>
                    </td>
                    <td><span className="patients-id-chip">{patient.patient_id || "—"}</span></td>
                    <td>{patient.age ?? "—"}{patient.age != null ? " yrs" : ""}</td>
                    <td>
                      <span className="patients-gender-tag">{formatGender(patient.gender)}</span>
                    </td>
                    <td>{patient.phone || "—"}</td>
                    <td>
                      <div className="patients-row-actions">
                        <button
                          type="button"
                          className="patients-action-button patients-assessment-action"
                          onClick={() => navigate(`/patients/${patient.id}/assessment`)}
                        >
                          <span>✚</span> Assessment
                        </button>
                        <button
                          type="button"
                          className="patients-action-button patients-history-action"
                          onClick={() => fetchXRayHistory(patient)}
                        >
                          <span>▧</span> X-ray history
                        </button>
                        <button
                          type="button"
                          className="patients-delete-action"
                          onClick={() => handleDelete(patient.id)}
                          aria-label={`Delete ${patient.name || "patient"}`}
                          title="Delete patient"
                        >
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedPatient && (
        <section className="patients-history-panel" aria-live="polite">
          <div className="patients-history-heading">
            <div className="patients-history-title">
              <span className="patients-history-icon">▧</span>
              <div>
                <div className="patients-eyebrow">PATIENT IMAGING RECORD</div>
                <h2>X-ray history</h2>
                <p>{selectedPatient.name || "Unnamed patient"} · {selectedPatient.patient_id || "Patient ID unavailable"}</p>
              </div>
            </div>
            <div className="patients-history-heading-actions">
              <span className="patients-xray-total">{totalXrays} X-rays</span>
              <button type="button" className="patients-close-button" onClick={closeHistory}>
                <span>×</span> Close
              </button>
            </div>
          </div>

          {historyLoading && (
            <div className="patients-loading patients-history-loading">
              <span className="patients-spinner" />
              <strong>Loading X-ray history</strong>
              <p>Fetching the patient's imaging records…</p>
            </div>
          )}
          {historyError && <div className="patients-alert" role="alert">{historyError}</div>}

          {!historyLoading && !historyError && xrayHistory.length === 0 && (
            <div className="patients-empty patients-empty-compact">
              <div className="patients-empty-icon">▧</div>
              <h3>No X-rays available</h3>
              <p>No X-ray records have been uploaded for this patient.</p>
            </div>
          )}

          {!historyLoading && !historyError && xrayHistory.length > 0 && (
            <div className="patients-xray-grid">
              {xrayHistory.map((xray) => (
                <article className="patients-xray-card" key={xray.id}>
                  <div className="patients-xray-card-heading">
                    <div>
                      <span className="patients-xray-label">IMAGING RECORD</span>
                      <h3>X-ray #{xray.id}</h3>
                    </div>
                    <span className="patients-xray-date">{formatDate(xray.uploaded_at)}</span>
                  </div>

                  <div className="patients-xray-image">
                    {imagesLoading ? (
                      <div className="patients-image-placeholder"><span className="patients-spinner" /> Loading image…</div>
                    ) : imageUrls[xray.id]?.original ? (
                      <img src={imageUrls[xray.id].original} alt={`Patient X-ray ${xray.id}`} />
                    ) : (
                      <div className="patients-image-placeholder">Original X-ray image could not be loaded.</div>
                    )}
                  </div>

                  {xray.prediction ? (
                    <div className="patients-xray-prediction">
                      <div className="patients-prediction-heading">
                        <h4>Prediction result</h4>
                        <span className="patients-model-tag">Model output</span>
                      </div>
                      <div className="patients-prediction-data">
                        <div><span>Predicted class</span><strong>{xray.prediction.predicted_class || "—"}</strong></div>
                        <div><span>Confidence</span><strong>{getConfidence(xray.prediction.confidence)}</strong></div>
                      </div>
                      {xray.prediction.heatmap_url && (
                        <div className="patients-gradcam-block">
                          <h4>Grad-CAM visualization</h4>
                          {imagesLoading ? (
                            <div className="patients-image-placeholder">Loading Grad-CAM…</div>
                          ) : imageUrls[xray.id]?.gradcam ? (
                            <img src={imageUrls[xray.id].gradcam} alt={`Grad-CAM heatmap for X-ray ${xray.id}`} />
                          ) : (
                            <div className="patients-image-placeholder">Grad-CAM image could not be loaded.</div>
                          )}
                          <p>Highlighted regions represent model attention and are not a confirmed lesion segmentation.</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="patients-no-prediction">No prediction available for this X-ray.</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default Patients;
