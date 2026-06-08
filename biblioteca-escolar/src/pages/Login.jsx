import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Mail, Lock, LogIn, Eye, EyeOff } from "lucide-react";
import usuarios from "../data/usuarios.json";

function Login({ setUsuario, setMensajeSesion }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verPassword, setVerPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const usuario = usuarios.find(
      (u) =>
        u.email === form.email &&
        u.password === form.password
    );

    if (usuario) {
      localStorage.setItem("usuarioLogueado", JSON.stringify(usuario));
      setUsuario(usuario);
      setMensajeSesion("Sesión iniciada correctamente");
      setTimeout(() => setMensajeSesion(""), 3000);
      navigate("/");
    } else {
      setError("Email o contraseña incorrectos.");
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card" aria-labelledby="titulo-login">
        <div className="auth-header">
          <BookOpen className="auth-icon" aria-hidden="true" />
          <h1 id="titulo-login">Iniciar sesión</h1>
          <p id="desc-login">Ingresá para acceder a tu cuenta de la biblioteca.</p>
        </div>

        <form
          className="auth-form"
          onSubmit={handleLogin}
          noValidate
          aria-describedby="desc-login"
        >
          <label htmlFor="email">
            Email *
            <span className="sr-only">(requerido)</span>
          </label>
          <div className="auth-input">
            <Mail aria-hidden="true" />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="tuemail@correo.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
              aria-required="true"
            />
          </div>

          <label htmlFor="password">
            Contraseña *
            <span className="sr-only">(requerido)</span>
          </label>
          <div className="auth-input">
            <Lock aria-hidden="true" />
            <input
              id="password"
              name="password"
              type={verPassword ? "text" : "password"}
              placeholder="Ingresá tu contraseña"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
              aria-required="true"
            />
            <button
              type="button"
              onClick={() => setVerPassword((v) => !v)}
              aria-label={verPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={verPassword}
              className="auth-toggle-password"
            >
              {verPassword
                ? <EyeOff size={16} aria-hidden="true" />
                : <Eye size={16} aria-hidden="true" />
              }
            </button>
          </div>

          <div aria-live="assertive" aria-atomic="true">
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            className="auth-button"
            type="submit"
            disabled={loading}
            aria-disabled={loading}
            aria-busy={loading}
          >
            <LogIn aria-hidden="true" />
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default Login;