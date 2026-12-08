import React from "react";
import { SignIn } from "@clerk/clerk-react";

export default function DoctorLogin() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f3f6fb",
        padding: "24px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "440px" }}>
        <h1 style={{ textAlign: "center", marginBottom: "10px" }}>
          🫁 PneumoGuard
        </h1>

        <p
          style={{
            textAlign: "center",
            color: "#64748b",
            marginBottom: "28px",
          }}
        >
          Doctor authentication portal
        </p>

        <SignIn
          routing="hash"
          signUpUrl="/doctor/register"
          forceRedirectUrl="/dashboard"
          fallbackRedirectUrl="/dashboard"
        />
      </div>
    </div>
  );
}
