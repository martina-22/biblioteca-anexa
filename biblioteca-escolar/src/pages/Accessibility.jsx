import { useState, useEffect, useId } from "react";
import { Settings, Type, Minus, Plus, Contrast } from "lucide-react";

const FONT_SIZE_MIN = 14;
const FONT_SIZE_MAX = 24;
const FONT_SIZE_DEFAULT = 16;
const FONT_SIZE_STEP = 2;

function Accesibilidad() {
  const [fontSize, setFontSize] = useState(
    () => Number(localStorage.getItem("fontSize")) || FONT_SIZE_DEFAULT
  );
  const [highContrast, setHighContrast] = useState(
    () => localStorage.getItem("highContrast") === "true"
  );

  const [anuncio, setAnuncio] = useState("");

  const textSizeGroupId = useId();
  const contrastDescId  = useId();
  const contrastHelpId  = useId();

  useEffect(() => {
    document.documentElement.style.setProperty("--app-font-size", `${fontSize}px`);
    localStorage.setItem("fontSize", fontSize);
  }, [fontSize]);

  useEffect(() => {
    document.body.classList.toggle("high-contrast-mode", highContrast);
    localStorage.setItem("highContrast", highContrast);
  }, [highContrast]);

  const disminuirTexto = () => {
    setFontSize((s) => {
      const next = Math.max(s - FONT_SIZE_STEP, FONT_SIZE_MIN);
      setAnuncio(`Tamaño de texto reducido a ${next}px`);
      return next;
    });
  };

  const aumentarTexto = () => {
    setFontSize((s) => {
      const next = Math.min(s + FONT_SIZE_STEP, FONT_SIZE_MAX);
      setAnuncio(`Tamaño de texto aumentado a ${next}px`);
      return next;
    });
  };

  const resetearTexto = () => {
    setFontSize(FONT_SIZE_DEFAULT);
    setAnuncio(`Tamaño de texto restablecido a ${FONT_SIZE_DEFAULT}px`);
  };

  const enMinimo = fontSize <= FONT_SIZE_MIN;
  const enMaximo = fontSize >= FONT_SIZE_MAX;

  return (
    <div  className="accessibility-page">

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {anuncio}
      </div>

      <section className="accessibility-card" aria-labelledby="titulo-accesibilidad">
        <h2 id="titulo-accesibilidad" className="section-title">
          <Settings className="section-icon" aria-hidden="true" />
          Configuración de Accesibilidad
        </h2>


        <article className="accessibility-block">
          <div className="block-title">
            <Type className="block-icon" aria-hidden="true" />
            <h3 id={textSizeGroupId}>Tamaño de Texto</h3>
          </div>

          <div
            className="text-size-controls"
            role="group"
            aria-labelledby={textSizeGroupId}
          >
            <button
              type="button"
              onClick={disminuirTexto}
              disabled={enMinimo}
              aria-label="Disminuir tamaño del texto"
              aria-disabled={enMinimo}
            >
              <Minus aria-hidden="true" />
            </button>


            <div className="text-preview" aria-hidden="true">
              <p style={{ fontSize: `${fontSize + 8}px` }}>Aa</p>
              <span>{fontSize}px</span>
            </div>

            <button
              type="button"
              onClick={aumentarTexto}
              disabled={enMaximo}
              aria-label="Aumentar tamaño del texto"
              aria-disabled={enMaximo}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className="reset-button"
            onClick={resetearTexto}
            disabled={fontSize === FONT_SIZE_DEFAULT}
            aria-disabled={fontSize === FONT_SIZE_DEFAULT}
            aria-label="Restablecer tamaño de texto al valor predeterminado"
          >
            Restablecer tamaño predeterminado
          </button>
        </article>


        <article className="accessibility-block">
          <div className="block-title">
            <Contrast className="block-icon" aria-hidden="true" />
            <h3 id={contrastDescId}>Contraste</h3>
          </div>

          <p id={contrastHelpId} className="contrast-help">
            Mejora la visibilidad del texto
          </p>

          <label
            className="switch"
            aria-label={`Alto contraste: ${highContrast ? "activado" : "desactivado"}`}
          >
            <input
              type="checkbox"
              role="switch"
              checked={highContrast}
              aria-checked={highContrast}
              aria-describedby={contrastHelpId}
              onChange={(e) => setHighContrast(e.target.checked)}
            />
            <span className="slider" aria-hidden="true" />
          </label>

          {highContrast && (
            <p className="contrast-message" role="status" aria-live="polite">
              Modo de alto contraste activado
            </p>
          )}
        </article>
      </section>
    </div >
  );
}

export default Accesibilidad;