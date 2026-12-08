import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { SignedIn, SignedOut, SignUp } from "@clerk/clerk-react";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import PatientRegister from "./pages/PatientRegister";
import ClinicalAssessment from "./pages/ClinicalAssessment";
import PredictionResult from "./pages/PredictionResult";
import XRayAnalysis from "./pages/XRayAnalysis";
import DoctorRegister from "./pages/DoctorRegister";
import DiagnosisConfirmation from "./pages/DiagnosisConfirmation";
import XRayResult from "./pages/XRayResult";
import DoctorLogin from "./pages/DoctorLogin";
import ProjectInformation from "./pages/ProjectInformation";
import LandingPage from "./pages/LandingPage";

function AppFooter() {
  return <footer className="pg-footer">
    <div className="pg-footer-inner">
      <div className="pg-footer-brand"><div className="pg-footer-logo">PG</div><div><strong>PNEUMOGUARD</strong><span>Clinical decision support</span></div></div>
      <div className="pg-footer-columns">
        <div className="pg-footer-column"><h3>Platform</h3><a href="/dashboard">Dashboard</a><a href="/patients">Patients</a><a href="/xray-analysis">X-ray analysis</a></div>
        <div className="pg-footer-column"><h3>Project</h3><a href="/project-information#about">About PneumoGuard</a><a href="/project-information#workflow">Clinical workflow</a><a href="/project-information#technology">Technology overview</a></div>
        <div className="pg-footer-column"><h3>Legal &amp; safety</h3><a href="/project-information#privacy">Privacy policy</a><a href="/project-information#disclaimer">Medical disclaimer</a><a href="/project-information#terms">Terms of use</a></div>
        <div className="pg-footer-column pg-footer-contact"><h3>Developer</h3><strong>Pranay Khairnar</strong><a href="mailto:khairnarpranay89@gmail.com">Email developer</a><a href="https://github.com/Pranay-SK" target="_blank" rel="noreferrer">GitHub</a><a href="https://www.linkedin.com/in/pranay-khairnar-4a9726301/" target="_blank" rel="noreferrer">LinkedIn</a></div>
      </div>
    </div>
    <div className="pg-footer-bottom"><span>© {new Date().getFullYear()} PneumoGuard. Academic project.</span><span>Designed and developed by Pranay Khairnar</span></div>
  </footer>;
}

function AppLayout() {
  const location = useLocation();
  const isLandingRoute = location.pathname === "/";
  const isAuthRoute = ["/login", "/signup", "/doctor/register"].includes(location.pathname);
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem("pneumoguard-theme") || "light"; } catch { return "light"; } });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("pneumoguard-theme", theme); } catch { /* Theme remains active for this session. */ }
  }, [theme]);
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);
  const toggleTheme = () => setTheme((current) => current === "dark" ? "light" : "dark");

  return <div className={`app ${isLandingRoute ? "landing-route-active" : ""}`}>
    {!isLandingRoute && <Navbar theme={theme} onToggleTheme={toggleTheme} onToggleSidebar={() => setSidebarOpen((value) => !value)} />}
    {isLandingRoute ? (
  <Routes>
    <Route
      path="/"
      element={
        <>
          <SignedIn>
            <Navigate to="/dashboard" replace />
          </SignedIn>

          <SignedOut>
            <LandingPage />
          </SignedOut>
        </>
      }
    />
  </Routes>
) : isAuthRoute ?
      <main className="main-content auth-content"><Routes>
        <Route path="/login" element={<DoctorLogin />} />
        <Route path="/signup" element={<SignUp routing="hash" signInUrl="/login" />} />
        <Route path="/doctor/register" element={<DoctorRegister />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes></main> : <>
        <div className="app-body">
          <SignedIn><Sidebar isOpen={sidebarOpen} onNavigate={() => setSidebarOpen(false)} /></SignedIn>
          <main className="main-content"><Routes>
            <Route path="/dashboard" element={<SignedIn><Dashboard /></SignedIn>} />
            <Route path="/patients" element={<SignedIn><Patients /></SignedIn>} />
            <Route path="/patients/register" element={<SignedIn><PatientRegister /></SignedIn>} />
            <Route path="/patients/:patientId/assessment" element={<SignedIn><ClinicalAssessment /></SignedIn>} />
            <Route path="/clinical" element={<Navigate to="/patients" replace />} />
            <Route path="/prediction-result" element={<SignedIn><PredictionResult /></SignedIn>} />
            <Route path="/xray-analysis" element={<SignedIn><XRayAnalysis /></SignedIn>} />
            <Route path="/xray" element={<Navigate to="/patients" replace />} />
            <Route path="/results" element={<Navigate to="/patients" replace />} />
            <Route path="/diagnosis-confirmation" element={<SignedIn><DiagnosisConfirmation /></SignedIn>} />
            <Route path="/assessments/:assessmentId/confirm-diagnosis" element={<SignedIn><DiagnosisConfirmation /></SignedIn>} />
            <Route path="/xray-result" element={<SignedIn><XRayResult /></SignedIn>} />
            <Route path="/project-information" element={<ProjectInformation />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <SignedOut><div style={{ maxWidth: 460, margin: "50px auto", textAlign: "center" }}><h2>Sign in to PneumoGuard</h2><p>Your clinical workspace requires an authenticated doctor account.</p><DoctorLogin /></div></SignedOut>
          </main>
        </div>
        <AppFooter />
      </>}
  </div>;
}

export default function App() { return <BrowserRouter><AppLayout /></BrowserRouter>; }
