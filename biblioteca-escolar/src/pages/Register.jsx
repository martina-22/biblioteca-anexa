import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, UserPlus, BookOpen, Eye, EyeOff } from "lucide-react";
import { registrarUsuario } from "../services/authService";
import { useToast } from "../components/Toast";

function Register() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState({ nombre: "", email: "", password: "" });
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [verPassword, setVerPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nombre.trim() || !form.email.trim() || !form.password) {
      setErrorMsg("Por favor completá todos los campos.");
      showToast("Completá todos los campos.", "warning");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const resultado = await registrarUsuario(form);
      setLoading(false);

      if (resultado.ok) {
        showToast("¡Cuenta creada exitosamente! Podés iniciar sesión.", "success");
        navigate("/login");
      } else {
        setErrorMsg(resultado.mensaje || "Error al crear la cuenta.");
        showToast("No se pudo completar el registro.", "error");
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setErrorMsg("Error de conexión.");
      showToast("Error inesperado.", "error");
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card" aria-labelledby="titulo-registro">
        <div className="auth-header">
          <BookOpen className="auth-icon" aria-hidden="true" />
          <h1 id="titulo-registro" style={{ fontSize: "1.6rem", margin: "0 0 0.5rem" }}>Crear Cuenta</h1>
          <p style={{ color: "var(--color-text-muted)", margin: 0, fontSize: "0.95rem" }}>
            Registrate para acceder a la biblioteca digital de la Escuela Anexa.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="nombre">Nombre y Apellido *</label>
          <div className="auth-input">
            <User size={18} color="var(--color-text-light)" aria-hidden="true" />
            <input
              id="nombre"
              name="nombre"
              type="text"
              placeholder="Ej: Martina Gomez"
              value={form.nombre}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <label htmlFor="email">Correo Electrónico *</label>
          <div className="auth-input">
            <Mail size={18} color="var(--color-text-light)" aria-hidden="true" />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="tuemail@correo.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="password">Contraseña *</label>
          <div className="auth-input">
            <Lock size={18} color="var(--color-text-light)" aria-hidden="true" />
            <input
              id="password"
              name="password"
              type={verPassword ? "text" : "password"}
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setVerPassword((v) => !v)}
              aria-label={verPassword ? "Ocultar contraseña escrita" : "Ver contraseña escrita"}
              aria-pressed={verPassword}
              className="auth-toggle-password"
            >
              {verPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>

          {errorMsg && (
            <p className="auth-error" role="alert" style={{ margin: 0, padding: "0.6rem", borderRadius: "8px", background: "var(--color-danger-50)", color: "var(--color-danger-600)" }}>
              {errorMsg}
            </p>
          )}

          <button className="auth-button" type="submit" disabled={loading}>
            <UserPlus size={18} aria-hidden="true" />
            <span>{loading ? "Creando cuenta..." : "Registrarme"}</span>
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
          ¿Ya tenés una cuenta? <Link to="/login" style={{ color: "var(--color-primary-600)", fontWeight: "700" }}>Iniciar sesión</Link>
        </p>
      </section>
    </div>
  );
}

export default Register;