import { useState } from "react";
import { NavLink } from "react-router-dom";

import {
  House,
  BookOpen,
  CalendarDays,
  Settings,
  Menu,
  X
} from "lucide-react";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={`main-header ${menuOpen ? "menu-open" : ""}`}>
      <div className="header-container">

        <div className="logo-section">
          <BookOpen className="nav-icon-header" />

          <div>
            <h1>Biblioteca Escuela Anexa</h1>
            <p>Tu espacio de aprendizaje</p>
          </div>
        </div>

        <button
          className="menu-button"
          type="button"
          aria-label={menuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className="desktop-nav" aria-label="Navegación principal">
          <ul className="nav-list">
            <li>
              <NavLink to="/" className={({ isActive }) => isActive ? "nav-active" : ""}>
                <House className="nav-icon" />
                Inicio
              </NavLink>
            </li>

            <li>
              <NavLink to="/activity" className={({ isActive }) => isActive ? "nav-active" : ""}>
                <CalendarDays className="nav-icon" />
                Actividades
              </NavLink>
            </li>

            <li>
              <NavLink to="/catalog" className={({ isActive }) => isActive ? "nav-active" : ""}>
                <BookOpen className="nav-icon" />
                Catálogo
              </NavLink>
            </li>

            <li>
              <NavLink to="/accessibility" className={({ isActive }) => isActive ? "nav-active" : ""}>
                <Settings className="nav-icon" />
                Accesibilidad
              </NavLink>
            </li>
          </ul>
        </nav>

      </div>

      {menuOpen && (
        <nav className="mobile-nav" aria-label="Navegación móvil">
          <ul className="mobile-nav-list">
            <li>
              <NavLink to="/" onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "nav-active" : ""}>
                <House className="nav-icon" />
                Inicio
              </NavLink>
            </li>

            <li>
              <NavLink to="/activity" onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "nav-active" : ""}>
                <CalendarDays className="nav-icon" />
                Actividades
              </NavLink>
            </li>

            <li>
              <NavLink to="/catalog" onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "nav-active" : ""}>
                <BookOpen className="nav-icon" />
                Catálogo
              </NavLink>
            </li>

            <li>
              <NavLink to="/accessibility" onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "nav-active" : ""}>
                <Settings className="nav-icon" />
                Accesibilidad
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

export default Header;