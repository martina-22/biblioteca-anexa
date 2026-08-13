import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useState, useCallback, useEffect, useRef } from "react";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Activity from "./pages/Activity";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import Accessibility from "./pages/Accessibility";
import Book from "./pages/Book";
import Event from "./pages/Event";
import BookViewer from "./pages/BookViewer";
import { ToastProvider } from "./components/Toast";

const TITULOS_PAGINAS = {
  "/": "Inicio | Biblioteca Escuela Anexa",
  "/activity": "Actividades Escolares | Biblioteca Escuela Anexa",
  "/catalog": "Catálogo de Libros | Biblioteca Escuela Anexa",
  "/accessibility": "Preferencias de Accesibilidad | Biblioteca Escuela Anexa",
  "/login": "Iniciar Sesión | Biblioteca Escuela Anexa",
  "/create-book": "Crear Nuevo Libro | Biblioteca Escuela Anexa",
  "/create-event": "Crear Nueva Actividad | Biblioteca Escuela Anexa",
};

function FocusAndRouteManager({ mainRef, setAnuncioRuta }) {
  const location = useLocation();

  useEffect(() => {
    // Actualizar título del documento
    const baseTitle = TITULOS_PAGINAS[location.pathname] || "Biblioteca Escuela Anexa";
    document.title = baseTitle;

    // Anuncio para lectores de pantalla (Windows Narrador / NVDA)
    setAnuncioRuta(`Navegación completada: ${baseTitle.split(" | ")[0]}`);

    // Enfocar el contenido principal para navegación por teclado
    mainRef.current?.focus();
  }, [location.pathname, mainRef, setAnuncioRuta]);

  return null;
}

function AppContent({
  usuario,
  setUsuario,
  cerrarSesion,
  dyslexiaFont,
  setDyslexiaFont,
  highContrast,
  setHighContrast,
  reducedMotion,
  setReducedMotion,
}) {
  const mainRef = useRef(null);
  const [anuncioRuta, setAnuncioRuta] = useState("");

  return (
    <>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal (Presiona Enter)
      </a>

      {/* Región viva para anuncios de navegación al Narrador de Windows */}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {anuncioRuta}
      </div>

      <Header usuario={usuario} cerrarSesion={cerrarSesion} />

      <FocusAndRouteManager mainRef={mainRef} setAnuncioRuta={setAnuncioRuta} />

      <main
        id="contenido-principal"
        ref={mainRef}
        tabIndex={-1}
        style={{ outline: "none" }}
      >
        <Routes>
          <Route path="/" element={<Home usuario={usuario} />} />
          <Route path="/activity" element={<Activity usuario={usuario} />} />
          <Route path="/catalog" element={<Catalog usuario={usuario} />} />
          <Route
            path="/accessibility"
            element={
              <Accessibility
                dyslexiaFont={dyslexiaFont}
                setDyslexiaFont={setDyslexiaFont}
                highContrast={highContrast}
                setHighContrast={setHighContrast}
                reducedMotion={reducedMotion}
                setReducedMotion={setReducedMotion}
              />
            }
          />
          <Route path="/login" element={<Login setUsuario={setUsuario} />} />
          <Route path="/create-book" element={<Book usuario={usuario} />} />
          <Route path="/create-event" element={<Event usuario={usuario} />} />
          <Route path="/viewer/:bookId" element={<BookViewer />} />
        </Routes>
      </main>
    </>
  );
}

function App() {
  const [usuario, setUsuario] = useState(
    () => JSON.parse(localStorage.getItem("usuarioLogueado"))
  );

  const [dyslexiaFont, setDyslexiaFont] = useState(
    () => localStorage.getItem("dyslexiaFont") === "true"
  );
  const [highContrast, setHighContrast] = useState(
    () => localStorage.getItem("highContrast") === "true"
  );
  const [reducedMotion, setReducedMotion] = useState(
    () => localStorage.getItem("reducedMotion") === "true"
  );

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem("usuarioLogueado");
    setUsuario(null);
  }, []);

  // Sincronizar clases de accesibilidad en body
  useEffect(() => {
    document.body.classList.toggle("dyslexia-font-mode", dyslexiaFont);
    localStorage.setItem("dyslexiaFont", dyslexiaFont);
  }, [dyslexiaFont]);

  useEffect(() => {
    document.body.classList.toggle("high-contrast-mode", highContrast);
    localStorage.setItem("highContrast", highContrast);
  }, [highContrast]);

  useEffect(() => {
    document.body.classList.toggle("reduced-motion-mode", reducedMotion);
    localStorage.setItem("reducedMotion", reducedMotion);
  }, [reducedMotion]);

  return (
    <ToastProvider>
      <BrowserRouter>
        <AppContent
          usuario={usuario}
          setUsuario={setUsuario}
          cerrarSesion={cerrarSesion}
          dyslexiaFont={dyslexiaFont}
          setDyslexiaFont={setDyslexiaFont}
          highContrast={highContrast}
          setHighContrast={setHighContrast}
          reducedMotion={reducedMotion}
          setReducedMotion={setReducedMotion}
        />
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;