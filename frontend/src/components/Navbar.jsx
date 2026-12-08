import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton, useUser } from "@clerk/clerk-react";
import { Link } from "react-router-dom";

export default function Navbar({ theme = "light", onToggleTheme, onToggleSidebar }) {
  const { user } = useUser();
  const displayName = user?.fullName || user?.primaryEmailAddress?.emailAddress || "Healthcare Professional";
  return (
    <nav className="navbar">
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <button className="menu-toggle" type="button" onClick={onToggleSidebar} aria-label="Toggle navigation">☰</button>
        <Link to="/" className="logo"><span className="logo-icon">🫁</span><span>PneumoGuard</span></Link>
      </div>
      <div className="navbar-right">
        <span className="status"><span className="status-indicator" />AI workspace</span>
        <button type="button" className="theme-toggle" onClick={onToggleTheme} aria-label="Toggle color theme">{theme === "dark" ? "☀️ Light" : "🌙 Dark"}</button>
        <SignedOut><div className="navbar-auth">
          <SignInButton mode="modal"><button className="nav-auth-btn signin-btn">Sign In</button></SignInButton>
          <SignUpButton mode="modal"><button className="nav-auth-btn signup-btn">Sign Up</button></SignUpButton>
        </div></SignedOut>
        <SignedIn><div className="navbar-user"><div className="user"><span className="user-icon">👨‍⚕️</span><span>{displayName}</span></div><UserButton afterSignOutUrl="/login" showName={false}/></div></SignedIn>
      </div>
    </nav>
  );
}
