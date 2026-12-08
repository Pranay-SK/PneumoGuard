import { NavLink } from "react-router-dom";

export default function Sidebar({ isOpen = false, onNavigate }) {
  const getClassName = ({isActive}) => `sidebar-link ${isActive ? "active" : ""}`;
  const close = () => onNavigate?.();
  return <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
    <div className="sidebar-navigation">
      <div className="sidebar-section-title">OVERVIEW</div>
      <NavLink to="/" end className={getClassName} onClick={close}><span className="sidebar-icon">▦</span><span>Dashboard</span></NavLink>
      <div className="sidebar-section-title">PATIENT MANAGEMENT</div>
      <NavLink to="/patients" className={getClassName} onClick={close}><span className="sidebar-icon">♙</span><span>Patients</span></NavLink>
      <NavLink to="/patients/register" className={getClassName} onClick={close}><span className="sidebar-icon">＋</span><span>Register Patient</span></NavLink>
      <div className="sidebar-section-title">CLINICAL WORKFLOW</div>
      <NavLink to="/clinical" className={getClassName} onClick={close}><span className="sidebar-icon">⚕</span><span>Clinical Assessment</span></NavLink>
      <NavLink to="/xray" className={getClassName} onClick={close}><span className="sidebar-icon">▤</span><span>X-Ray Analysis</span></NavLink>
      <NavLink to="/results" className={getClassName} onClick={close}><span className="sidebar-icon">▧</span><span>Prediction Results</span></NavLink>
    </div>
    <div className="sidebar-footer"><div className="sidebar-footer-icon">🫁</div><div><strong>PneumoGuard</strong><span>Clinical decision support</span></div></div>
  </aside>;
}
