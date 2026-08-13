import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Play, Square, Volume2, BookOpen, Type, Minus, Plus, Gauge, Sparkles } from "lucide-react";
import { obtenerLibros } from "../services/bookService";
import { stopSpeaking } from "../services/accessibilityService";
import { useToast } from "../components/Toast";

function BookViewer() {
  const { bookId } = useParams();
  const { showToast } = useToast();
  const [libro, setLibro] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [highlightedWordIndex, setHighlightedWordIndex] = useState(-1);
  const [viewerFontSize, setViewerFontSize] = useState(18);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [anuncioFicha, setAnuncioFicha] = useState("");

  useEffect(() => {
    const cargarLibro = async () => {
      setCargando(true);
      try {
        const todos = await obtenerLibros();
        const encontrado = todos.find((l) => l.id === bookId);
        setLibro(encontrado);
        if (encontrado) {
          setAnuncioFicha(`Se cargó la ficha del libro: ${encontrado.titulo}, escrito por ${encontrado.autor}. Categoría: ${encontrado.categoria}. ${encontrado.esDigital ? "Formato digital con opción de lectura en voz alta." : "Disponible en formato físico para solicitar en biblioteca."}`);
        }
      } catch (e) {
        console.error(e);
        showToast("No se pudo cargar el libro digital.", "error");
      } finally {
        setCargando(false);
      }
    };
    cargarLibro();

    return () => {
      stopSpeaking();
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [bookId, showToast]);

  const parrafosConPalabras = useMemo(() => {
    if (!libro || !libro.contenidoDigital) return [];
    
    let absoluteWordIndex = 0;
    const parrafos = libro.contenidoDigital.split(/\n+/);
    
    return parrafos.map((parrafoText) => {
      const words = parrafoText.split(/\s+/).filter(Boolean);
      return words.map((word) => {
        const index = absoluteWordIndex;
        absoluteWordIndex++;
        return { text: word, index };
      });
    });
  }, [libro]);

  const handleLeerEnVozAlta = () => {
    if (!libro) return;
    if (reproduciendo) {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setReproduciendo(false);
      setHighlightedWordIndex(-1);
      showToast("Lectura pausada", "info");
    } else {
      if (!window.speechSynthesis) {
        showToast("Tu navegador no soporta sintetizador de voz.", "warning");
        return;
      }
      window.speechSynthesis.cancel();
      setHighlightedWordIndex(-1);

      setTimeout(() => {
        const textoALeer = libro.contenidoDigital;
        const utterance = new SpeechSynthesisUtterance(textoALeer);
        
        utterance.rate = playbackRate;
        utterance.lang = "es-ES";

        utterance.onboundary = (event) => {
          if (event.name === "word") {
            const indexChar = event.charIndex;
            const prefix = textoALeer.slice(0, indexChar);
            const trimmed = prefix.trim();
            const wordsList = trimmed ? trimmed.split(/\s+/) : [];
            setHighlightedWordIndex(wordsList.length);
          }
        };

        utterance.onend = () => {
          setReproduciendo(false);
          setHighlightedWordIndex(-1);
          showToast("¡Has completado la lectura del cuento!", "success");
        };

        utterance.onerror = () => {
          setReproduciendo(false);
          setHighlightedWordIndex(-1);
        };

        setReproduciendo(true);
        window.speechSynthesis.speak(utterance);
        showToast("Iniciando cuentacuentos...", "info");
      }, 50);
    }
  };

  if (cargando) {
    return (
      <div className="viewer-page">
        <Link to="/catalog" className="back-link-btn">
          <ArrowLeft size={18} /> Volver al catálogo
        </Link>
        <div className="empty-state" style={{ marginTop: "2rem" }}>
          <p>Cargando libro digital...</p>
        </div>
      </div>
    );
  }

  if (!libro) {
    return (
      <div className="viewer-page">
        <Link to="/catalog" className="back-link-btn">
          <ArrowLeft size={18} /> Volver al catálogo
        </Link>
        <div className="empty-state" style={{ marginTop: "2rem" }}>
          <h3>Libro no encontrado</h3>
          <p>El recurso que buscas no existe o fue retirado del catálogo.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="viewer-page">
      {/* Región viva de anuncio automático para lectores de pantalla */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {anuncioFicha}
      </div>

      <div className="viewer-header-nav">
        <Link to="/catalog" className="back-link-btn" aria-label="Volver al catálogo de libros">
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Volver al Catálogo</span>
        </Link>
      </div>

      <div className="viewer-container">
        {/* Barra Lateral Izquierda con Información y Controles */}
        <aside
          className="viewer-sidebar"
          tabIndex={0}
          aria-label={`Ficha técnica de: ${libro.titulo}. Autor: ${libro.autor}. Categoría: ${libro.categoria}. ${libro.esDigital ? "Formato: Digital y audiolibro." : "Formato: Libro impreso."}`}
        >
          <div aria-hidden="true">
            <div className="viewer-cover-wrapper">
              <img
                src={libro.imagen || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80"}
                alt={`Portada de ${libro.titulo}`}
              />
            </div>

            <h2 style={{ fontSize: "1.3rem", marginBottom: "0.25rem" }}>{libro.titulo}</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", margin: "0 0 1rem" }}>Por {libro.autor}</p>

            <div className="book-tags">
              <span className="book-tag">Categoría: {libro.categoria}</span>
              {libro.esDigital && <span className="book-tag tag-digital">Digital / Audio</span>}
            </div>
          </div>

          {libro.contenidoDigital ? (
            <div style={{ marginTop: "1.5rem" }}>
              <button
                type="button"
                className={`audiobook-btn ${reproduciendo ? "active" : ""}`}
                onClick={handleLeerEnVozAlta}
                aria-label={reproduciendo ? "Detener cuentacuentos en voz alta" : "Escuchar cuentacuentos en voz alta"}
              >
                {reproduciendo ? (
                  <>
                    <Square size={18} aria-hidden="true" />
                    <span>Detener Cuentacuentos</span>
                  </>
                ) : (
                  <>
                    <Volume2 size={18} aria-hidden="true" />
                    <span>Escuchar Cuentacuentos</span>
                  </>
                )}
              </button>

              {/* Controles de lectura */}
              <div style={{ background: "var(--color-bg-app)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", marginTop: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>Tamaño de letra:</span>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button
                      type="button"
                      onClick={() => setViewerFontSize((s) => Math.max(14, s - 2))}
                      style={{ padding: "0.3rem 0.6rem", borderRadius: "4px", background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
                      aria-label="Reducir tamaño de letra"
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span style={{ fontSize: "0.85rem", padding: "0.2rem 0.4rem" }}>{viewerFontSize}px</span>
                    <button
                      type="button"
                      onClick={() => setViewerFontSize((s) => Math.min(26, s + 2))}
                      style={{ padding: "0.3rem 0.6rem", borderRadius: "4px", background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
                      aria-label="Aumentar tamaño de letra"
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>Velocidad:</span>
                  <div style={{ display: "flex", gap: "0.3rem" }}>
                    {[0.8, 1.0, 1.2].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => {
                          setPlaybackRate(rate);
                          if (reproduciendo) {
                            showToast(`Velocidad ajustada a ${rate}x (reinicia la reproducción)`, "info");
                          }
                        }}
                        style={{
                          padding: "0.25rem 0.5rem",
                          borderRadius: "4px",
                          fontSize: "0.8rem",
                          fontWeight: "600",
                          background: playbackRate === rate ? "var(--color-primary-600)" : "var(--color-surface)",
                          color: playbackRate === rate ? "#ffffff" : "var(--color-text-main)",
                          border: "1px solid var(--color-border)"
                        }}
                        aria-label={`Velocidad de reproducción a ${rate}x`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ background: "var(--color-bg-app)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", marginTop: "1.5rem" }} aria-hidden="true">
              <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--color-text-muted)" }}>
                📖 Este libro está disponible en formato físico para préstamo en la biblioteca escolar.
              </p>
            </div>
          )}
        </aside>

        {/* Panel Central de Contenido */}
        <main className="viewer-content-card">
          {libro.contenidoDigital ? (
            <article className="story-reader">
              <header className="story-header" aria-hidden="true">
                <BookOpen size={24} color="var(--color-primary-600)" aria-hidden="true" />
                <h1 style={{ fontSize: "1.75rem", margin: 0 }}>{libro.titulo}</h1>
              </header>

              <div className="story-body" style={{ fontSize: `${viewerFontSize}px` }} tabIndex={0} aria-label="Texto del cuento:">
                {parrafosConPalabras.map((parrafoWords, pIdx) => (
                  <p key={pIdx} className="story-paragraph">
                    {parrafoWords.map((wordObj) => {
                      const esActiva = wordObj.index === highlightedWordIndex;
                      return (
                        <span
                          key={wordObj.index}
                          className={`story-word ${esActiva ? "word-highlighted" : ""}`}
                        >
                          {wordObj.text}{" "}
                        </span>
                      );
                    })}
                  </p>
                ))}
              </div>

              <footer style={{ marginTop: "3rem", padding: "1.5rem", background: "var(--color-bg-app)", borderRadius: "var(--radius-md)", textAlign: "center", border: "1px solid var(--color-border)" }} aria-hidden="true">
                <Sparkles size={24} color="var(--color-primary-600)" aria-hidden="true" style={{ margin: "0 auto 0.5rem" }} />
                <p style={{ margin: 0, fontWeight: "600" }}>
                  ¡Llegaste al final de la lectura! Esperamos que hayas disfrutado de este cuento.
                </p>
              </footer>
            </article>
          ) : (
            <div
              className="physical-info-pane"
              tabIndex={0}
              aria-label={`Instrucciones para solicitar el libro impreso: ${libro.titulo}. Paso 1: Ubicar la Biblioteca Central en la Planta Alta de la escuela. Paso 2: Presentar tu carnet escolar al bibliotecario y solicitar el libro de ${libro.autor}. Paso 3: Retirarlo para sala de lectura silenciosa durante los recreos o llevarlo a tu hogar por un plazo de 7 días.`}
            >
              <div aria-hidden="true">
                <h2 style={{ fontSize: "1.4rem", marginBottom: "1.5rem" }}>
                  ¿Cómo solicitar y leer este libro en la Escuela Anexa?
                </h2>
                <div style={{ display: "grid", gap: "1.25rem" }}>
                  <div style={{ background: "var(--color-bg-app)", padding: "1.25rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--color-border)" }}>
                    <h3 style={{ fontSize: "1.1rem", margin: "0 0 0.4rem", color: "var(--color-primary-800)" }}>
                      1. Ubicá la Biblioteca en el Plano
                    </h3>
                    <p style={{ margin: 0, color: "var(--color-text-muted)" }}>
                      La Biblioteca Central se encuentra en la planta alta de la Escuela Anexa (podés consultar el mapa interactivo en Inicio).
                    </p>
                  </div>

                  <div style={{ background: "var(--color-bg-app)", padding: "1.25rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--color-border)" }}>
                    <h3 style={{ fontSize: "1.1rem", margin: "0 0 0.4rem", color: "var(--color-primary-800)" }}>
                      2. Pedilo al Bibliotecario
                    </h3>
                    <p style={{ margin: 0, color: "var(--color-text-muted)" }}>
                      Presentá tu carnet escolar y solicitá el ejemplar: <strong>{libro.titulo}</strong> de <strong>{libro.autor}</strong>.
                    </p>
                  </div>

                  <div style={{ background: "var(--color-bg-app)", padding: "1.25rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--color-border)" }}>
                    <h3 style={{ fontSize: "1.1rem", margin: "0 0 0.4rem", color: "var(--color-primary-800)" }}>
                      3. Modalidad de Préstamo
                    </h3>
                    <p style={{ margin: 0, color: "var(--color-text-muted)" }}>
                      Podés disfrutarlo en la sala de lectura silenciosa durante los recreos o llevarlo a tu hogar por un plazo de 7 días.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default BookViewer;
