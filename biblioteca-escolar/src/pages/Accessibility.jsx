import { useState, useEffect } from "react";
import { Settings, Type, Minus, Plus, Contrast } from "lucide-react";

function Accesibilidad() {
  const [fontSize, setFontSize] = useState(() => {
    return Number(localStorage.getItem("fontSize")) || 16;
  });

  const [highContrast, setHighContrast] = useState(() => {
    return localStorage.getItem("highContrast") === "true";
  });

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--app-font-size",
      `${fontSize}px`
    );

    localStorage.setItem("fontSize", fontSize);
  }, [fontSize]);

  useEffect(() => {
    document.body.classList.toggle("high-contrast-mode", highContrast);

    localStorage.setItem("highContrast", highContrast);
  }, [highContrast]);

  const disminuirTexto = () => {
    if (fontSize > 14) setFontSize(fontSize - 2);
  };

  const aumentarTexto = () => {
    if (fontSize < 24) setFontSize(fontSize + 2);
  };

  const resetearTexto = () => {
    setFontSize(16);
  };

  return (
    <main className="accessibility-page">
      <section className="accessibility-card" aria-labelledby="titulo-accesibilidad">
        <h2 id="titulo-accesibilidad" className="section-title">
          <Settings className="section-icon" />
          Configuración de Accesibilidad
        </h2>

        <article className="accessibility-block">
          <div className="block-title">
            <Type className="block-icon" />
            <h3>Tamaño de Texto</h3>
          </div>

          <div className="text-size-controls">
            <button onClick={disminuirTexto} aria-label="Disminuir tamaño del texto">
              <Minus />
            </button>

            <div className="text-preview">
              <p style={{ fontSize: `${fontSize + 8}px` }}>Aa</p>
              <span>{fontSize}px</span>
            </div>

            <button onClick={aumentarTexto} aria-label="Aumentar tamaño del texto">
              <Plus />
            </button>
          </div>

          <button className="reset-button" onClick={resetearTexto}>
            Restablecer tamaño predeterminado
          </button>
        </article>

        <article className="accessibility-block">
          <div className="block-title">
            <Contrast className="block-icon" />
            <h3>Contraste</h3>
          </div>

          <p className="contrast-description">Alto Contraste</p>
          <p className="contrast-help">Mejora la visibilidad del texto</p>

          <label className="switch">
            <input
              type="checkbox"
              checked={highContrast}
              onChange={() => setHighContrast(!highContrast)}
            />
            <span className="slider"></span>
          </label>

          {highContrast && (
            <div className="contrast-message">
              Modo de alto contraste activado
            </div>
          )}
        </article>
      </section>
    </main>
  );
}

export default Accesibilidad;