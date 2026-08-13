import { useState, useCallback } from "react";
import { BookPlus, ArrowLeft, Image as ImageIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { crearLibro } from "../services/bookService";
import { useToast } from "../components/Toast";

const CATEGORIAS = [
  "Ficción", "Aventura", "Fantasía", "Infantil",
  "Educativo", "Ciencia", "Historia",
];

const CICLOS = ["Primer Ciclo", "Segundo Ciclo", "Docentes"];

const FORM_INICIAL = {
  titulo: "",
  autor: "",
  categoria: "",
  ciclo: "Primer Ciclo",
  disponible: true,
  esDigital: false,
  contenidoDigital: "",
  imagen: "",
};

function CrearLibro({ usuario }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState(FORM_INICIAL);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const setField = useCallback((campo, valor) =>
    setForm((prev) => ({ ...prev, [campo]: valor })),
  []);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setField(name, type === "checkbox" ? checked : value);
  }, [setField]);

  const handleImagen = useCallback((e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onloadend = () => setField("imagen", lector.result);
    lector.readAsDataURL(archivo);
  }, [setField]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.titulo.trim() || !form.autor.trim()) {
      setErrorMsg("El título y el autor son obligatorios.");
      showToast("Por favor completá los campos requeridos.", "warning");
      return;
    }

    if (!form.categoria) {
      setErrorMsg("Por favor seleccioná una categoría.");
      showToast("Seleccioná una categoría para el libro.", "warning");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const resultado = await crearLibro({
        titulo: form.titulo.trim(),
        autor: form.autor.trim(),
        categoria: form.categoria,
        ciclo: form.ciclo,
        disponible: form.disponible,
        esDigital: form.esDigital,
        contenidoDigital: form.contenidoDigital,
        imagen: form.imagen || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
      });

      setLoading(false);

      if (resultado.ok) {
        showToast("¡Libro agregado al catálogo con éxito!", "success");
        navigate("/catalog");
      } else {
        setErrorMsg(resultado.mensaje || "Error al crear el libro.");
        showToast("Error al registrar el libro", "error");
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setErrorMsg("Ocurrió un error inesperado.");
      showToast("Error de conexión al guardar", "error");
    }
  };

  if (!usuario) {
    return (
      <div className="auth-page">
        <section className="auth-card" style={{ maxWidth: "520px", textAlign: "center" }}>
          <BookPlus className="auth-icon" style={{ margin: "0 auto 1rem" }} />
          <h2 style={{ fontSize: "1.4rem", margin: "0 0 0.5rem" }}>Acceso Restringido</h2>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
            Debés iniciar sesión con tu cuenta para poder agregar nuevos libros a la colección escolar.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
            <Link to="/login" className="btn-hero-primary" style={{ padding: "0.6rem 1.2rem" }}>
              Iniciar Sesión
            </Link>
            <Link to="/catalog" className="back-link-btn">
              Volver al Catálogo
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <section className="auth-card" style={{ maxWidth: "560px" }} aria-labelledby="titulo-crear-libro">
        <div style={{ marginBottom: "1rem" }}>
          <Link to="/catalog" className="back-link-btn" aria-label="Volver al catálogo">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Volver</span>
          </Link>
        </div>

        <div className="auth-header">
          <BookPlus className="auth-icon" aria-hidden="true" />
          <h2 id="titulo-crear-libro" style={{ fontSize: "1.5rem", margin: "0 0 0.4rem" }}>Nuevo Libro</h2>
          <p style={{ color: "var(--color-text-muted)", margin: 0, fontSize: "0.9rem" }}>
            Agregá un libro físico o cuento digital a la colección escolar.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="imagen-libro">Foto / Portada del Libro</label>
          <div className="auth-input">
            <input
              id="imagen-libro"
              type="file"
              accept="image/*"
              onChange={handleImagen}
            />
          </div>

          {form.imagen && (
            <div style={{ textAlign: "center", margin: "0.5rem 0" }}>
              <img
                src={form.imagen}
                alt="Vista previa de portada"
                style={{ maxHeight: "150px", borderRadius: "8px", margin: "0 auto" }}
              />
            </div>
          )}

          <label htmlFor="titulo">Título de la obra *</label>
          <div className="auth-input">
            <input
              id="titulo"
              name="titulo"
              type="text"
              value={form.titulo}
              onChange={handleChange}
              placeholder="Ej: Cuentos de la Selva"
              required
            />
          </div>

          <label htmlFor="autor">Autor / Ilustrador *</label>
          <div className="auth-input">
            <input
              id="autor"
              name="autor"
              type="text"
              value={form.autor}
              onChange={handleChange}
              placeholder="Ej: Horacio Quiroga"
              required
            />
          </div>

          <fieldset className="tipo-fieldset">
            <legend>Categoría</legend>
            <div className="custom-select-wrap">
              {CATEGORIAS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`custom-select-option ${form.categoria === cat ? "selected" : ""}`}
                  onClick={() => setField("categoria", cat)}
                  aria-pressed={form.categoria === cat}
                >
                  {cat}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="tipo-fieldset">
            <legend>Ciclo Escolar Sugerido</legend>
            <div className="custom-select-wrap">
              {CICLOS.map((ciclo) => (
                <button
                  key={ciclo}
                  type="button"
                  className={`custom-select-option ${form.ciclo === ciclo ? "selected" : ""}`}
                  onClick={() => setField("ciclo", ciclo)}
                  aria-pressed={form.ciclo === ciclo}
                >
                  {ciclo}
                </button>
              ))}
            </div>
          </fieldset>

          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", margin: "0.5rem 0" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
              <input
                id="esDigital"
                name="esDigital"
                type="checkbox"
                checked={form.esDigital}
                onChange={handleChange}
              />
              Material Digital (E-book / Audiolibro)
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
              <input
                id="disponible"
                name="disponible"
                type="checkbox"
                checked={form.disponible}
                onChange={handleChange}
              />
              Disponible en Estantería
            </label>
          </div>

          {form.esDigital && (
            <>
              <label htmlFor="contenidoDigital">Texto del Cuento Digital</label>
              <div className="auth-input" style={{ padding: "0.5rem" }}>
                <textarea
                  id="contenidoDigital"
                  name="contenidoDigital"
                  rows={4}
                  value={form.contenidoDigital}
                  onChange={handleChange}
                  placeholder="Escribí aquí el cuento corto que será leído por el sintetizador de voz..."
                  style={{ width: "100%", border: "none", outline: "none", resize: "vertical", fontFamily: "inherit" }}
                />
              </div>
            </>
          )}

          {errorMsg && (
            <p className="auth-error" role="alert" style={{ margin: 0, padding: "0.6rem", borderRadius: "8px", background: "var(--color-danger-50)", color: "var(--color-danger-600)" }}>
              {errorMsg}
            </p>
          )}

          <button
            className="auth-button"
            type="submit"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? "Registrando obra..." : "Guardar en el Catálogo"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default CrearLibro;