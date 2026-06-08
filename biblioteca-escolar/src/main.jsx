import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import "./style.css";

const fontSize = Number(localStorage.getItem("fontSize")) || 16;
document.documentElement.style.setProperty("--app-font-size", `${fontSize}px`);

if (localStorage.getItem("highContrast") === "true") {
  document.body.classList.add("high-contrast-mode");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);