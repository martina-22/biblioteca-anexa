import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useState, useCallback, useEffect, useRef } from "react";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Activity from "./pages/Activity";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import Accessibility from "./pages/Accessibility";
import Book from "./pages/Book";
import Event from "./pages/Event";

const SESSION_MESSAGE_DURATION = 3000;

function FocusManager({ mainRef }) {
  const location = useLocation();

  useEffect(() => {
    mainRef.current?.focus();
  }, [location.pathname]);

  return null;
}

function AppContent({ usuario, setUsuario, cerrarSesion, mensajeSesion, setMensajeSesion }) {
  const mainRef = useRef(null);

  return (
    <>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      <Header usuario={usuario} cerrarSesion={cerrarSesion} />

      {mensajeSesion && (
        <div
          className="session-message"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {mensajeSesion}
        </div>
      )}

      <FocusManager mainRef={mainRef} />

      <main
        id="contenido-principal"
        ref={mainRef}
        tabIndex={-1}
        style={{ outline: "none" }}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/accessibility" element={<Accessibility />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login setUsuario={setUsuario} setMensajeSesion={setMensajeSesion} />} />
          <Route path="/create-book" element={<Book usuario={usuario} />} />
          <Route path="/create-event" element={<Event usuario={usuario} />} />
        </Routes>
      </main>
    </>
  );
}

function App() {
  const [usuario, setUsuario] = useState(
    () => JSON.parse(localStorage.getItem("usuarioLogueado"))
  );
  const [mensajeSesion, setMensajeSesion] = useState("");

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem("usuarioLogueado");
    setUsuario(null);
    setMensajeSesion("Sesión cerrada correctamente");
    setTimeout(() => setMensajeSesion(""), SESSION_MESSAGE_DURATION);
  }, []);

  return (
    <BrowserRouter>
      <AppContent
        usuario={usuario}
        setUsuario={setUsuario}
        cerrarSesion={cerrarSesion}
        mensajeSesion={mensajeSesion}
        setMensajeSesion={setMensajeSesion}
      />
    </BrowserRouter>
  );
}

export default App;