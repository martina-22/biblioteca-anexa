import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, UserPlus, BookOpen, Eye, EyeOff } from "lucide-react";
import { registrarUsuario } from "../services/authService";

function Registro() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: "", email: "", password: "" });
  const [mensaje, setMensaje] = useState({ texto: "", error: false });
  const [loading, setLoading] = useState(false);
  const [verPassword, setVerPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensaje({ texto: "", error: false });

    const resultado = await registrarUsuario(form);

    setMensaje({ texto: resultado.mensaje, error: !resultado.ok });
    setLoading(false);

    if (resultado.ok) {
      setForm({ nombre: "", email: "", password: "" });
      setTimeout(() => navigate("/login"), 1500);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="titulo-registro">
        <div className="auth-header">
          <BookOpen className="auth-icon" aria-hidden="true" />
          <h2 id="titulo-registro">Crear Cuenta</h2>
          <p>Registrate para acceder a la biblioteca digital.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="nombre">Nombre completo</label>
          <div className="auth-input">
            <User aria-hidden="true" />
            <input
              id="nombre"
              name="nombre"
              type="text"
              placeholder="Nombre y apellido"
              value={form.nombre}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <label htmlFor="email">Email</label>
          <div className="auth-input">
            <Mail aria-hidden="true" />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="password">Contraseña</label>
          <div className="auth-input">
            <Lock aria-hidden="true" />
            <input
              id="password"
              name="password"
              type={verPassword ? "text" : "password"}
              placeholder="Mínimo 8 caracteres"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <button
              type="button"
              onClick={() => setVerPassword((v) => !v)}
              aria-label={verPassword ? "Ocultar contraseña" : "Ver contraseña"}
              className="auth-toggle-password"
            >
              {verPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {mensaje.texto && (
            <p className={mensaje.error ? "auth-error" : "auth-success"} role="alert">
              {mensaje.texto}
            </p>
          )}

          <button className="auth-button" type="submit" disabled={loading}>
            <UserPlus aria-hidden="true" />
            {loading ? "Registrando..." : "Registrarse"}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tenés cuenta? <Link to="/login">Iniciar sesión</Link>
        </p>
      </section>
    </main>
  );
}

export default Registro;