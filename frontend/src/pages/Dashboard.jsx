import { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import {
  patientAPI,
  assessmentAPI,
  xrayAPI,
  predictionAPI,
  doctorAPI,
} from "../services/api";

const DATE_RANGES = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "All time", value: 0 },
];

export default function Dashboard() {
  const [stats, setStats] = useState({
    patients: 0,
    assessments: 0,
    xrays: 0,
    unassessed: 0,
  });
  const [patients, setPatients] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [allPredictions, setAllPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [range, setRange] = useState(30);
  const [activeView, setActiveView] = useState("predictions");
  const { isLoaded, isSignedIn } = useAuth();

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [
        patientsResponse,
        assessmentsResponse,
        xrayResponse,
        predictionsResponse,
      ] = await Promise.all([
        patientAPI.getAll(),
        assessmentAPI.getAll(),
        xrayAPI.getAll(),
        predictionAPI.getClinicalPredictions(),
      ]);

      const patientData = Array.isArray(patientsResponse.data)
        ? patientsResponse.data
        : patientsResponse.data?.results || [];
      const assessmentData = Array.isArray(assessmentsResponse.data)
        ? assessmentsResponse.data
        : assessmentsResponse.data?.results || [];
      const xrayData = Array.isArray(xrayResponse.data)
        ? xrayResponse.data
        : xrayResponse.data?.results || [];
      const predictionData = Array.isArray(predictionsResponse.data)
        ? predictionsResponse.data
        : predictionsResponse.data?.results || [];

      const unassessedCount = predictionData.filter(
        (item) => item.severity_level === "UNASSESSED"
      ).length;

      setStats({
        patients: patientData.length,
        assessments: assessmentData.length,
        xrays: xrayData.length,
        unassessed: unassessedCount,
      });
      setAllPredictions(predictionData);
      setPatients(
        [...patientData]
          .sort(
            (a, b) =>
              new Date(b.created_at || 0) - new Date(a.created_at || 0)
          )
          .slice(0, 6)
      );
      setPredictions(
        [...predictionData]
          .sort(
            (a, b) =>
              new Date(b.created_at || 0) - new Date(a.created_at || 0)
          )
          .slice(0, 8)
      );
    } catch (err) {
      console.error(
        "Dashboard loading error:",
        err.response?.status,
        err.response?.data || err.message
      );
      setError("Unable to load some dashboard information. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const initializeDoctor = async () => {
      try {
        await doctorAPI.linkClerk();
        if (!cancelled) await loadDashboardData();
      } catch (err) {
        console.error(
          "Doctor initialization failed:",
          err.response?.status,
          err.response?.data || err.message
        );
        if (!cancelled) {
          setError(
            err.response?.data?.error ||
              err.response?.data?.detail ||
              "Unable to activate your doctor account. Check your doctor registration and verified Clerk email."
          );
          setLoading(false);
        }
      }
    };

    initializeDoctor();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, loadDashboardData]);

  const totalPredictions = allPredictions.length;
  const unassessedPredictions = allPredictions.filter(
    (item) => item.severity_level === "UNASSESSED"
  ).length;
  const averageMortalityProbability =
    totalPredictions > 0
      ? allPredictions.reduce(
          (sum, item) => sum + Number(item.severity_score || 0),
          0
        ) / totalPredictions
      : 0;

  const severityDistribution = useMemo(() => {
    const counts = new Map();
    allPredictions.forEach((item) => {
      const level = String(item.severity_level || "UNASSESSED").trim() || "UNASSESSED";
      counts.set(level, (counts.get(level) || 0) + 1);
    });
    const palette = ["#3d70ee", "#20b99f", "#9274ed", "#e5a847", "#e16c83", "#4aa6cf"];
    let offset = 0;
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([level, count], index) => {
      const percentage = totalPredictions ? (count / totalPredictions) * 100 : 0;
      const item = { level, count, percentage, color: palette[index % palette.length], start: offset };
      offset += percentage;
      return item;
    });
  }, [allPredictions, totalPredictions]);

  const visiblePredictions = useMemo(() => {
    if (!range) return predictions;
    const cutoff = Date.now() - range * 24 * 60 * 60 * 1000;
    return predictions.filter((item) => {
      const timestamp = new Date(item.created_at || 0).getTime();
      return Number.isFinite(timestamp) && timestamp >= cutoff;
    });
  }, [predictions, range]);

  const activityBars = useMemo(() => {
    const days = 7;
    const now = new Date();
    const buckets = Array.from({ length: days }, (_, index) => {
      const date = new Date(now);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (days - 1 - index));
      return {
        key: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString("en-IN", { weekday: "short" }),
        count: 0,
      };
    });
    allPredictions.forEach((item) => {
      const date = new Date(item.created_at || 0);
      if (!Number.isFinite(date.getTime())) return;
      const key = date.toISOString().slice(0, 10);
      const bucket = buckets.find((entry) => entry.key === key);
      if (bucket) bucket.count += 1;
    });
    const max = Math.max(1, ...buckets.map((bucket) => bucket.count));
    return buckets.map((bucket) => ({
      ...bucket,
      height: Math.max(7, (bucket.count / max) * 100),
    }));
  }, [allPredictions]);

  const formatDate = (date) =>
    !date
      ? "—"
      : new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

  const formatProbability = (value) => `${Number(value || 0).toFixed(2)}%`;

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-pulse" /> CLINICAL INTELLIGENCE WORKSPACE</div>
          <h1>Your clinical overview<span>.</span></h1>
          <p>Monitor patient activity, review AI-assisted assessments, and keep your workflow moving.</p>
          <div className="hero-meta">
            <span className="hero-meta-icon">✦</span>
            <span>PneumoGuard <b>AI-assisted</b> decision support</span>
          </div>
        </div>
        <div className="hero-actions">
          <Link to="/patients/register" className="primary-button">
            <span>＋</span> Register patient
          </Link>
          <Link to="/xray" className="secondary-button">
            <span>⌁</span> Analyze X-ray
          </Link>
        </div>
        <div className="hero-orbit hero-orbit-one" />
        <div className="hero-orbit hero-orbit-two" />
        <div className="hero-glow" />
      </div>

      {error && <div className="dashboard-error" role="alert"><span>!</span>{error}</div>}

      <div className="section-heading">
        <div>
          <span className="section-kicker">AT A GLANCE</span>
          <h2>Workspace metrics</h2>
        </div>
        <span className="live-label"><i /> {loading ? "Updating data" : "Your workspace"}</span>
      </div>

      <div className="dashboard-cards">
        <StatCard icon="♙" className="patients-icon" label="Total patients" value={loading ? "—" : stats.patients} note="Registered in workspace" />
        <StatCard icon="✚" className="assessment-icon" label="Clinical assessments" value={loading ? "—" : stats.assessments} note="Completed assessments" />
        <StatCard icon="▧" className="xray-icon" label="X-ray analyses" value={loading ? "—" : stats.xrays} note="Imaging records" />
        <StatCard icon="⌁" className="risk-icon" label="Unclassified predictions" value={loading ? "—" : stats.unassessed} note="Require clinical review" />
      </div>

      <div className="dashboard-grid dashboard-grid-primary">
        <section className="dashboard-panel patients-panel">
          <PanelHeader icon="♙" title="Recent patients" subtitle="Your latest patient registrations" link="/patients" linkText="View patient list" />
          {loading ? <PanelMessage>Loading patient records…</PanelMessage> : patients.length === 0 ? <PanelMessage>No patients registered yet.</PanelMessage> : (
            <div className="recent-patients-list">
              {patients.map((patient, index) => (
                <div className="patient-row" key={patient.id}>
                  <div className={`patient-avatar avatar-tone-${index % 5}`}>{patient.name ? patient.name.charAt(0).toUpperCase() : "P"}</div>
                  <div className="patient-info">
                    <strong>{patient.name || "Unnamed patient"}</strong>
                    <span>{patient.patient_id || "Patient ID unavailable"}</span>
                  </div>
                  <div className="patient-age"><span>AGE</span><strong>{patient.age ?? "—"}</strong></div>
                  <div className="patient-date">{formatDate(patient.created_at)}</div>
                  <span className="row-chevron">›</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel summary-panel">
          <PanelHeader icon="◈" title="Prediction intelligence" subtitle="Overview of model-generated estimates" />
          {loading ? <PanelMessage>Loading prediction summary…</PanelMessage> : totalPredictions === 0 ? <PanelMessage>No clinical predictions available.</PanelMessage> : (
            <>
              <div className="prediction-total-card">
                <div>
                  <span className="metric-overline">TOTAL PREDICTIONS</span>
                  <strong>{totalPredictions}</strong>
                  <small>Recorded in your workspace</small>
                </div>
                <div className="total-icon">◈</div>
              </div>
              <div className="summary-metrics">
                <div className="summary-metric"><span>Unclassified predictions</span><strong>{unassessedPredictions}</strong></div>
                <div className="summary-metric"><span>Average mortality probability</span><strong>{formatProbability(averageMortalityProbability)}</strong></div>
              </div>
              <div className="summary-footnote"><span>ⓘ</span> Model-generated estimates only. They are not validated clinical severity categories; clinical interpretation is required.</div>
            </>
          )}
        </section>
      </div>

      <div className="dashboard-grid dashboard-grid-secondary">
        <section className="dashboard-panel activity-panel">
          <PanelHeader icon="⌁" title="Prediction activity" subtitle="Prediction records created over the last 7 days" />
          {loading ? <PanelMessage>Loading activity…</PanelMessage> : (
            <div className="activity-chart" aria-label="Prediction activity over the last seven days">
              <div className="activity-chart-top">
                <div><strong>{activityBars.reduce((sum, item) => sum + item.count, 0)}</strong><span>Predictions this week</span></div>
                <span className="chart-legend"><i /> Daily records</span>
              </div>
              <div className="activity-bars">
                {activityBars.map((item) => (
                  <div className="activity-bar-column" key={item.key} title={`${item.label}: ${item.count} predictions`}>
                    <span className="activity-bar-value">{item.count || ""}</span>
                    <div className="activity-bar-track"><div className="activity-bar-fill" style={{ height: `${item.height}%` }} /></div>
                    <span className="activity-bar-label">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="dashboard-panel risk-distribution-panel">
          <PanelHeader icon="◉" title="Prediction distribution" subtitle="Breakdown by recorded severity level" />
          {loading ? <PanelMessage>Loading prediction distribution…</PanelMessage> : totalPredictions === 0 ? <PanelMessage>No prediction records to summarize.</PanelMessage> : (
            <div className="severity-chart-layout">
              <div
                className="severity-donut"
                role="img"
                aria-label={severityDistribution.map((item) => `${item.level}: ${item.count}`).join(", ")}
                style={{
                  background: `conic-gradient(${severityDistribution.map((item) => `${item.color} ${item.start}% ${item.start + item.percentage}%`).join(", ")})`,
                }}
              >
                <div className="severity-donut-hole">
                  <strong>{totalPredictions}</strong>
                  <span>Total records</span>
                </div>
              </div>
              <div className="severity-legend">
                {severityDistribution.map((item) => (
                  <div className="severity-legend-row" key={item.level}>
                    <span className="severity-legend-name">
                      <i style={{ backgroundColor: item.color }} />
                      <span>{item.level.replace(/_/g, " ")}</span>
                    </span>
                    <strong>{item.count}</strong>
                    <small>{item.percentage.toFixed(1)}%</small>
                  </div>
                ))}
              </div>
            </div>
          )}
          <p className="chart-disclaimer">Distribution reflects saved prediction labels; it is not a measure of model accuracy.</p>
        </section>
      </div>

      <section className="dashboard-panel quick-actions-panel">
        <PanelHeader icon="✦" title="Clinical quick actions" subtitle="Jump directly into your main workflows" />
        <div className="quick-actions-grid">
          <Link to="/patients/register" className="quick-action-card">
            <span className="quick-action-icon quick-action-blue">＋</span>
            <span><strong>Register patient</strong><small>Create a new patient record</small></span><b>→</b>
          </Link>
          <Link to="/clinical" className="quick-action-card">
            <span className="quick-action-icon quick-action-teal">✚</span>
            <span><strong>Clinical assessment</strong><small>Record clinical observations</small></span><b>→</b>
          </Link>
          <Link to="/xray" className="quick-action-card">
            <span className="quick-action-icon quick-action-purple">▧</span>
            <span><strong>X-ray analysis</strong><small>Open chest X-ray workflow</small></span><b>→</b>
          </Link>
          <Link to="/results" className="quick-action-card">
            <span className="quick-action-icon quick-action-amber">▤</span>
            <span><strong>Prediction results</strong><small>Review saved results</small></span><b>→</b>
          </Link>
        </div>
      </section>

      <section className="dashboard-panel recent-predictions-panel">
        <div className="prediction-panel-heading">
          <PanelHeader icon="✧" title="Recent predictions" subtitle="Latest AI-assisted clinical assessment records" />
          <div className="prediction-controls">
            <div className="view-switch" role="group" aria-label="Prediction list view">
              <button className={activeView === "predictions" ? "selected" : ""} onClick={() => setActiveView("predictions")}>Predictions</button>
              <button className={activeView === "all" ? "selected" : ""} onClick={() => setActiveView("all")}>All records</button>
            </div>
            <select value={range} onChange={(event) => setRange(Number(event.target.value))} aria-label="Filter prediction date range">
              {DATE_RANGES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
        </div>
        {loading ? <PanelMessage>Loading prediction records…</PanelMessage> : (
          <div className="prediction-list">
            {(activeView === "all" ? visiblePredictions : visiblePredictions.slice(0, 5)).length === 0 ? (
              <PanelMessage>No predictions found for this date range.</PanelMessage>
            ) : (activeView === "all" ? visiblePredictions : visiblePredictions.slice(0, 5)).map((prediction) => (
              <div className="prediction-row" key={prediction.id}>
                <div className="prediction-icon">✧</div>
                <div className="prediction-info">
                  <strong>{prediction.patient_name || "Unknown patient"}</strong>
                  <span>{prediction.patient_code || "Patient ID unavailable"}</span>
                  <span>Estimated in-hospital mortality probability: {formatProbability(prediction.severity_score)}</span>
                </div>
                <div className="prediction-result">
                  <span className="prediction-status">Model estimate</span>
                  <small>{formatDate(prediction.created_at)}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="dashboard-disclaimer">
        <span>ⓘ</span>
        <p>PneumoGuard is an AI-powered clinical decision-support system. Predictions are intended to assist healthcare professionals and should not be considered a definitive diagnosis.</p>
      </div>
    </div>
  );
}

function StatCard({ icon, className, label, value, note }) {
  return (
    <div className="dashboard-card">
      <div className={`dashboard-card-icon ${className}`}>{icon}</div>
      <div className="dashboard-card-content">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
      <span className="card-accent" />
    </div>
  );
}

function PanelHeader({ icon, title, subtitle, link, linkText }) {
  return (
    <div className="panel-header">
      <div className="panel-title-wrap">
        <span className="panel-title-icon">{icon}</span>
        <div><h2>{title}</h2><p>{subtitle}</p></div>
      </div>
      {link && <Link to={link}>{linkText}<span> →</span></Link>}
    </div>
  );
}

function PanelMessage({ children }) {
  return <div className="panel-empty">{children}</div>;
}
