import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ErrorBoundary } from "./anatomy/ErrorBoundary";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary fallback={<div style={{ padding: 40, color: "#e8eef2", fontFamily: "sans-serif" }}>Something went wrong while starting the site. Please reload.</div>}>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
