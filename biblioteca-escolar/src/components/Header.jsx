import { useState, useCallback } from "react";
import { NavLink } from "react-router-dom";
import {
  House, BookOpen, CalendarDays, Settings,
  Menu, X, LogIn, LogOut, BookPlus,
} from "lucide-react";

const NAV_LINKS = [
  { to: "/",             label: "Inicio",       icon: House },
  { to: "/activity",    label: "Actividades",  icon: CalendarDays },
  { to: "/catalog",     label: "Catálogo",     icon: BookOpen },
  { to: "/accessibility", label: "Accesibilidad", icon: Settings },
];

const navClass = ({ isActive }) => isActive ? "nav-active" : undefined;

function Header({ usuario, cerrarSesion }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const cerrarMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((o) => !o), []);

  const esBibliotecario = usuario?.rol === "bibliotecario";

  const links = [
    ...NAV_LINKS,
    ...(esBibliotecario
      ? [{ to: "/create-book", label: "Crear Libro", icon: BookPlus }]
      : []),
    ...(!usuario
      ? [{ to: "/login", label: "Iniciar sesión", icon: LogIn }]
      : []),
  ];

  const renderLinks = (onNavigate) =>
    links.map(({ to, label, icon: Icon }) => (
      <li key={to}>
        <NavLink to={to} className={navClass} onClick={onNavigate}>
          <Icon className="nav-icon" aria-hidden="true" />
          {label}
        </NavLink>
      </li>
    ));

  return (
    <header className={`main-header ${menuOpen ? "menu-open" : ""}`}>
      <div className="header-container">
        <div className="logo-section">
          <BookOpen className="nav-icon-header" aria-hidden="true" />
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
          aria-controls="mobile-nav"
          onClick={toggleMenu}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav className="desktop-nav" aria-label="Navegación principal">
          <ul className="nav-list">
            {renderLinks(undefined)}
            {usuario && (
              <li>
                <button
                  type="button"
                  className="logout-button"
                  onClick={cerrarSesion}
                >
                  <LogOut className="nav-icon" aria-hidden="true" />
                  Cerrar sesión
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>

      <nav
        id="mobile-nav"
        className="mobile-nav"
        aria-label="Navegación móvil"
        hidden={!menuOpen}
      >
        <ul className="mobile-nav-list">
          {renderLinks(cerrarMenu)}
          {usuario && (
            <li>
              <button
                type="button"
                className="logout-button"
                onClick={() => { cerrarSesion(); cerrarMenu(); }}
              >
                <LogOut className="nav-icon" aria-hidden="true" />
                Cerrar sesión
              </button>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}

export default Header;