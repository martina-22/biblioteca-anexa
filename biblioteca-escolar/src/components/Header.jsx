import { useState, useCallback } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  House, BookOpen, CalendarDays, Settings,
  Menu, X, LogIn, LogOut, UserCheck
} from "lucide-react";
import { useToast } from "./Toast";

const NAV_LINKS = [
  { to: "/",             label: "Inicio",       icon: House },
  { to: "/catalog",     label: "Catálogo",     icon: BookOpen },
  { to: "/activity",    label: "Actividades",  icon: CalendarDays },
  { to: "/accessibility", label: "Accesibilidad", icon: Settings },
];

const navClass = ({ isActive }) => (isActive ? "nav-active" : undefined);

function Header({ usuario, cerrarSesion }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { showToast } = useToast();

  const cerrarMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((o) => !o), []);

  const handleLogout = useCallback(() => {
    cerrarSesion();
    cerrarMenu();
    showToast("Sesión cerrada correctamente", "info");
  }, [cerrarSesion, cerrarMenu, showToast]);

  const links = [
    ...NAV_LINKS,
    ...(!usuario
      ? [{ to: "/login", label: "Iniciar sesión", icon: LogIn }]
      : []),
  ];

  const renderLinks = (onNavigate) =>
    links.map(({ to, label, icon: Icon }) => (
      <li key={to}>
        <NavLink to={to} className={navClass} onClick={onNavigate}>
          <Icon className="nav-icon" aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      </li>
    ));

  return (
    <header className="main-header">
      <div className="header-container">
        <Link to="/" className="logo-section" aria-label="Ir a la página principal de la Biblioteca Escuela Anexa">
          <div className="logo-badge" aria-hidden="true">
            <BookOpen className="nav-icon-header" />
          </div>
          <div>
            <h1>Biblioteca Escuela Anexa</h1>
            <p>Tu espacio de lectura y aprendizaje</p>
          </div>
        </Link>

        <button
          className="menu-button"
          type="button"
          aria-label={menuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={toggleMenu}
        >
          {menuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>

        <nav className="desktop-nav" aria-label="Navegación principal">
          <ul className="nav-list">
            {renderLinks(undefined)}
            {usuario && (
              <>
                <li>
                  <span className="user-greeting" title={`Conectado como ${usuario.nombre || usuario.email}`}>
                    <UserCheck size={16} aria-hidden="true" />
                    <span>{usuario.nombre || "Usuario"}</span>
                  </span>
                </li>
                <li>
                  <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                    aria-label="Cerrar sesión de usuario"
                  >
                    <LogOut className="nav-icon" aria-hidden="true" />
                    <span>Salir</span>
                  </button>
                </li>
              </>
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
          {usuario && (
            <li>
              <div className="user-greeting" style={{ marginBottom: "0.5rem" }}>
                <UserCheck size={16} aria-hidden="true" />
                <span>Hola, {usuario.nombre || usuario.email}</span>
              </div>
            </li>
          )}
          {renderLinks(cerrarMenu)}
          {usuario && (
            <li>
              <button
                type="button"
                className="logout-button"
                onClick={handleLogout}
                style={{ width: "100%", justifyContent: "center", marginTop: "0.5rem" }}
              >
                <LogOut className="nav-icon" aria-hidden="true" />
                <span>Cerrar sesión</span>
              </button>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}

export default Header;