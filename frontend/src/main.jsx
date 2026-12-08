import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import {
  ClerkProvider,
  useAuth,
} from "@clerk/clerk-react";

import App from "./App.jsx";
import "./style.css";

import { setClerkTokenGetter } from "./services/api";

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPublishableKey) {
  throw new Error("Missing Clerk Publishable Key in frontend/.env");
}

function ClerkAxiosBridge() {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    console.log("CLERK BRIDGE:", {
      isLoaded,
      isSignedIn,
      getTokenAvailable: typeof getToken === "function",
    });

    if (isLoaded && isSignedIn) {
      setClerkTokenGetter(getToken);
      console.log("CLERK BRIDGE: Token getter registered.");
    } else {
      setClerkTokenGetter(null);
      console.log("CLERK BRIDGE: No active session.");
    }

    return () => {
      setClerkTokenGetter(null);
    };
  }, [getToken, isLoaded, isSignedIn]);

  return null;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <ClerkAxiosBridge />
      <App />
    </ClerkProvider>
  </React.StrictMode>
);
