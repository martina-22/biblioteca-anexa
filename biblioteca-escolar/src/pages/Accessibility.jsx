import { useState, useEffect, useId } from "react";
import {
  Settings, Type, Minus, Plus, Sparkles, Eye, Zap,
  HelpCircle, CheckCircle2, ShieldCheck, Laptop
} from "lucide-react";
import { useToast } from "../components/Toast";

const FONT_SIZE_MIN = 14;
const FONT_SIZE_MAX = 24;
const FONT_SIZE_DEFAULT = 16;
const FONT_SIZE_STEP = 2;

function Accessibility({
  dyslexiaFont,
  setDyslexiaFont,
  highContrast,
  setHighContrast,
  reducedMotion,
  setReducedMotion,
}) {
  const { showToast } = useToast();
  const [fontSize, setFontSize] = useState(
    () => Number(localStorage.getItem("fontSize")) || FONT_SIZE_DEFAULT
  );

  const textSizeGroupId = useId();
  const dyslexiaDescId  = useId();
  const dyslexiaHelpId  = useId();
  const contrastDescId  = useId();
  const contrastHelpId  = useId();
  const motionDescId    = useId();
  const motionHelpId    = useId();

  useEffect(() => {
    document.documentElement.style.setProperty("--app-font-size", `${fontSize}px`);
    localStorage.setItem("fontSize", fontSize);
  }, [fontSize]);

  const disminuirTexto = () => {
    const next = Math.max(fontSize - FONT_SIZE_STEP, FONT_SIZE_MIN);
    if (next !== fontSize) {
      setFontSize(next);
      showToast(`Tamaño de texto: ${next} píxeles`, "info");
    }
  };

  const aumentarTexto = () => {
    const next = Math.min(fontSize + FONT_SIZE_STEP, FONT_SIZE_MAX);
    if (next !== fontSize) {
      setFontSize(next);
      showToast(`Tamaño de texto: ${next} píxeles`, "info");
    }
  };

  const resetearTexto = () => {
    setFontSize(FONT_SIZE_DEFAULT);
    showToast(`Tamaño de texto restablecido a ${FONT_SIZE_DEFAULT} píxeles`, "info");
  };

  const toggleDyslexia = (checked) => {
    setDyslexiaFont(checked);
    showToast(
      checked ? "Tipografía de lectura fácil activada (Lexend)" : "Tipografía estándar restablecida",
      "success"
    );
  };

  const toggleHighContrast = (checked) => {
    setHighContrast(checked);
    showToast(
      checked ? "Modo Alto Contraste activado" : "Modo Alto Contraste desactivado",
      "info"
    );
  };

  const toggleReducedMotion = (checked) => {
    setReducedMotion(checked);
    showToast(
      checked ? "Reducción de movimiento activada" : "Animaciones estándar restauradas",
      "info"
    );
  };

  const enMinimo = fontSize <= FONT_SIZE_MIN;
  const enMaximo = fontSize >= FONT_SIZE_MAX;

  return (
    <div className="accessibility-page">
      {/* 1. Tarjeta Informativa de Integración con el Narrador de Windows */}
      <section
        className="accessibility-card narrator-guide-card"
        aria-labelledby="titulo-narrador-windows"
      >
        <div className="section-header-row" style={{ marginBottom: "1rem" }}>
          <div className="section-title-wrap">
            <h2 id="titulo-narrador-windows" style={{ display: "flex", alignItems: "center", gap: "0.6rem", margin: 0 }}>
              <Laptop className="stat-icon-blue" style={{ width: "32px", height: "32px", borderRadius: "8px", padding: "4px" }} aria-hidden="true" />
              Lectores de Pantalla y Narrador de Windows
            </h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", marginTop: "0.4rem" }}>
              Esta aplicación está 100% optimizada para funcionar directamente con el <strong>Narrador nativo de Windows</strong>, <strong>NVDA</strong> y <strong>JAWS</strong> mediante estándares WCAG 2.1 AA.
            </p>
          </div>
        </div>

        <div className="narrator-shortcuts-grid">
          <div className="narrator-shortcut-item">
            <div className="shortcut-badge">
              <kbd>Win</kbd> + <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
            </div>
            <div className="shortcut-content">
              <strong>Activar / Detener Narrador de Windows</strong>
              <p>Inicia el lector nativo de Windows en cualquier momento sin necesidad de software extra.</p>
            </div>
          </div>

          <div className="narrator-shortcut-item">
            <div className="shortcut-badge">
              <kbd>Tab</kbd> / <kbd>Shift + Tab</kbd>
            </div>
            <div className="shortcut-content">
              <strong>Navegación Interactiva</strong>
              <p>Avanza o retrocede entre botones, enlaces, formularios y salas del mapa.</p>
            </div>
          </div>

          <div className="narrator-shortcut-item">
            <div className="shortcut-badge">
              <kbd>H</kbd> / <kbd>1 - 6</kbd>
            </div>
            <div className="shortcut-content">
              <strong>Navegar por Encabezados</strong>
              <p>Con el Narrador activo, salta directamente entre los títulos y secciones principales.</p>
            </div>
          </div>

          <div className="narrator-shortcut-item">
            <div className="shortcut-badge">
              <kbd>D</kbd> / Puntos de Referencia
            </div>
            <div className="shortcut-content">
              <strong>Zonas y Regiones (Landmarks)</strong>
              <p>Salta velozmente entre el Menú, Contenido Principal, Plano Escolar y Notificaciones.</p>
            </div>
          </div>
        </div>

        <div className="narrator-status-banner" role="status" aria-live="polite">
          <ShieldCheck size={20} color="var(--color-success-600)" aria-hidden="true" />
          <span>
            Todo el código cuenta con marcado semántico (<code>role</code>, <code>aria-live</code>, <code>aria-label</code> y focos controlados) para que el Narrador lea estados, respuestas de juegos y cambios de página en tiempo real.
          </span>
        </div>
      </section>

      {/* 2. Preferencias Visuales y de Personalización */}
      <section className="accessibility-card" aria-labelledby="titulo-accesibilidad">
        <div className="section-header-row" style={{ marginBottom: "1rem" }}>
          <h2 id="titulo-accesibilidad" style={{ display: "flex", alignItems: "center", gap: "0.6rem", margin: 0 }}>
            <Settings className="stat-icon-blue" style={{ width: "32px", height: "32px", borderRadius: "8px", padding: "4px" }} aria-hidden="true" />
            Preferencias de Visualización y Foco
          </h2>
        </div>
        <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", marginBottom: "1.5rem" }}>
          Ajustá la visualización de la plataforma para adaptar el contraste, las fuentes y el seguimiento visual.
        </p>

        {/* Tamaño del Texto */}
        <article className="accessibility-block">
          <div className="block-title">
            <Type size={22} color="var(--color-primary-600)" aria-hidden="true" />
            <h3 id={textSizeGroupId} style={{ margin: 0, fontSize: "1.1rem" }}>Tamaño de Letra en la Aplicación</h3>
          </div>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.88rem", margin: "0.25rem 0 1rem" }}>
            Ajustá el tamaño base de la letra en toda la plataforma (14px a 24px).
          </p>

          <div
            className="text-size-controls"
            role="group"
            aria-labelledby={textSizeGroupId}
          >
            <button
              type="button"
              onClick={disminuirTexto}
              disabled={enMinimo}
              aria-label="Disminuir tamaño de letra"
              aria-disabled={enMinimo}
            >
              <Minus size={18} aria-hidden="true" />
            </button>

            <div className="text-preview" aria-hidden="true">
              <p style={{ fontSize: `${fontSize + 6}px`, margin: 0, fontWeight: "700" }}>Aa</p>
              <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{fontSize}px</span>
            </div>

            <button
              type="button"
              onClick={aumentarTexto}
              disabled={enMaximo}
              aria-label="Aumentar tamaño de letra"
              aria-disabled={enMaximo}
            >
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className="reset-button"
            onClick={resetearTexto}
            disabled={fontSize === FONT_SIZE_DEFAULT}
            aria-disabled={fontSize === FONT_SIZE_DEFAULT}
          >
            Restablecer tamaño predeterminado ({FONT_SIZE_DEFAULT}px)
          </button>
        </article>

        {/* Tipografía Lectura Fácil (Lexend / Dislexia) */}
        <article className="accessibility-block">
          <div className="block-title">
            <Sparkles size={22} color="var(--color-primary-600)" aria-hidden="true" />
            <h3 id={dyslexiaDescId} style={{ margin: 0, fontSize: "1.1rem" }}>Tipografía de Lectura Fácil (Lexend)</h3>
          </div>

          <p id={dyslexiaHelpId} style={{ color: "var(--color-text-muted)", fontSize: "0.88rem", margin: "0.25rem 0 1rem" }}>
            Aplica una tipografía con espaciado y caracteres diferenciados para reducir la fatiga visual y facilitar la lectura en personas con dislexia.
          </p>

          <label
            className="switch"
            aria-label={`Fuente de lectura fácil: ${dyslexiaFont ? "activada" : "desactivada"}`}
          >
            <input
              type="checkbox"
              role="switch"
              checked={dyslexiaFont}
              aria-checked={dyslexiaFont}
              aria-describedby={dyslexiaHelpId}
              onChange={(e) => toggleDyslexia(e.target.checked)}
            />
            <span className="slider" aria-hidden="true" />
          </label>
        </article>

        {/* Modo Alto Contraste */}
        <article className="accessibility-block">
          <div className="block-title">
            <Eye size={22} color="var(--color-primary-600)" aria-hidden="true" />
            <h3 id={contrastDescId} style={{ margin: 0, fontSize: "1.1rem" }}>Modo de Alto Contraste</h3>
          </div>

          <p id={contrastHelpId} style={{ color: "var(--color-text-muted)", fontSize: "0.88rem", margin: "0.25rem 0 1rem" }}>
            Maximiza la legibilidad con fondos de alto contraste, bordes gruesos y textos nítidos según los lineamientos de baja visión.
          </p>

          <label
            className="switch"
            aria-label={`Modo de alto contraste: ${highContrast ? "activado" : "desactivado"}`}
          >
            <input
              type="checkbox"
              role="switch"
              checked={highContrast}
              aria-checked={highContrast}
              aria-describedby={contrastHelpId}
              onChange={(e) => toggleHighContrast(e.target.checked)}
            />
            <span className="slider" aria-hidden="true" />
          </label>
        </article>

        {/* Reducción de Animaciones */}
        <article className="accessibility-block">
          <div className="block-title">
            <Zap size={22} color="var(--color-primary-600)" aria-hidden="true" />
            <h3 id={motionDescId} style={{ margin: 0, fontSize: "1.1rem" }}>Reducir Animaciones y Transiciones</h3>
          </div>

          <p id={motionHelpId} style={{ color: "var(--color-text-muted)", fontSize: "0.88rem", margin: "0.25rem 0 1rem" }}>
            Desactiva los efectos de movimiento y desplazamientos continuos de la tortuga para personas con sensibilidad vestibular o mareo por movimiento.
          </p>

          <label
            className="switch"
            aria-label={`Reducción de animaciones: ${reducedMotion ? "activada" : "desactivada"}`}
          >
            <input
              type="checkbox"
              role="switch"
              checked={reducedMotion}
              aria-checked={reducedMotion}
              aria-describedby={motionHelpId}
              onChange={(e) => toggleReducedMotion(e.target.checked)}
            />
            <span className="slider" aria-hidden="true" />
          </label>
        </article>
      </section>
    </div>
  );
}

export default Accessibility;