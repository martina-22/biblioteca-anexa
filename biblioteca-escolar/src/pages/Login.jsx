import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Mail, Lock, LogIn, Eye, EyeOff } from "lucide-react";
import { loginUsuario } from "../services/authService";
import { useToast } from "../components/Toast";

function Login({ setUsuario }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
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

    setTimeout(() => {
      const usuario = loginUsuario(form.email, form.password);

      if (usuario) {
        localStorage.setItem("usuarioLogueado", JSON.stringify(usuario));
        setUsuario(usuario);
        showToast(`¡Bienvenido/a, ${usuario.nombre || usuario.email}!`, "success");
        navigate("/catalog");
      } else {
        setError("Email o contraseña incorrectos. Verificá tus datos.");
        showToast("Credenciales incorrectas", "error");
        setLoading(false);
      }
    }, 200);
  };

  return (
    <div className="auth-page">
      <section className="auth-card" aria-labelledby="titulo-login">
        <div className="auth-header">
          <BookOpen className="auth-icon" aria-hidden="true" />
          <h1 id="titulo-login" style={{ fontSize: "1.6rem", margin: "0 0 0.5rem" }}>Iniciar Sesión</h1>
          <p id="desc-login" style={{ color: "var(--color-text-muted)", margin: 0, fontSize: "0.95rem" }}>
            Ingresá a tu cuenta de la Biblioteca Escuela Anexa.
          </p>
        </div>

        <form
          className="auth-form"
          onSubmit={handleLogin}
          noValidate
          aria-describedby="desc-login"
        >
          <label htmlFor="email">
            Correo Electrónico *
          </label>
          <div className="auth-input">
            <Mail size={18} color="var(--color-text-light)" aria-hidden="true" />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="tuemail@escuela.edu.ar"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
              aria-required="true"
            />
          </div>

          <label htmlFor="password">
            Contraseña *
          </label>
          <div className="auth-input">
            <Lock size={18} color="var(--color-text-light)" aria-hidden="true" />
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
              aria-label={verPassword ? "Ocultar contraseña" : "Ver contraseña"}
              aria-pressed={verPassword}
              className="auth-toggle-password"
            >
              {verPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>

          {error && (
            <p className="auth-error" role="alert" style={{ margin: 0, padding: "0.6rem 0.9rem", background: "var(--color-danger-50)", border: "1px solid var(--color-danger-600)", borderRadius: "var(--radius-md)", color: "var(--color-danger-600)", fontSize: "0.88rem", fontWeight: "600" }}>
              {error}
            </p>
          )}

          <button
            className="auth-button"
            type="submit"
            disabled={loading}
            aria-disabled={loading}
            aria-busy={loading}
          >
            <LogIn size={18} aria-hidden="true" />
            <span>{loading ? "Iniciando sesión..." : "Ingresar"}</span>
          </button>
        </form>
      </section>
    </div>
  );
}

export default Login;