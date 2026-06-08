import { useState, useCallback } from "react";
import { BookPlus, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { crearLibro } from "../services/bookService";

const CATEGORIAS = [
  "Ficción", "Aventura", "Fantasía", "Infantil",
  "Educativo", "Ciencia", "Historia",
];

const capitalizar = (texto) =>
  texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();

const FORM_INICIAL = {
  titulo: "",
  autor: "",
  categoria: "",
  disponible: true,
  imagen: "",
};

function CrearLibro() {
  const [form, setForm] = useState(FORM_INICIAL);
  const [mensaje, setMensaje] = useState({ texto: "", error: false });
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

    if (!form.categoria) {
      setMensaje({ texto: "Seleccioná una categoría.", error: true });
      return;
    }

    setLoading(true);
    setMensaje({ texto: "", error: false });

    const resultado = await crearLibro({
      titulo: capitalizar(form.titulo),
      autor: capitalizar(form.autor),
      categoria: form.categoria,
      disponible: form.disponible,
      imagen: form.imagen,
    });

    setMensaje({ texto: resultado.mensaje, error: !resultado.ok });
    setLoading(false);

    if (resultado.ok) setForm(FORM_INICIAL);
  };

  return (
    <div className="auth-page">
      <section className="auth-card" aria-labelledby="titulo-crear-libro">
        <div className="back-button-container">
          <Link to="/catalog" className="back-icon-button" aria-label="Volver al catálogo">
            <ArrowLeft size={22} aria-hidden="true" />
          </Link>
        </div>

        <div className="auth-header">
          <BookPlus className="auth-icon" aria-hidden="true" />
          <h2 id="titulo-crear-libro">Crear Libro</h2>
          <p>Cargá un libro para mostrarlo luego en la aplicación.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="imagen-libro">Foto del libro</label>
          <div className="auth-input">
            <input
              id="imagen-libro"
              type="file"
              accept="image/*"
              onChange={handleImagen}
            />
          </div>

          {form.imagen && (
            <img
              className="book-preview"
              src={form.imagen}
              alt="Vista previa de la portada del libro"
            />
          )}

          <label htmlFor="titulo">Título</label>
          <div className="auth-input">
            <input
              id="titulo"
              name="titulo"
              type="text"
              value={form.titulo}
              onChange={handleChange}
              placeholder="Ej: El Principito"
              required
            />
          </div>

          <label htmlFor="autor">Autor</label>
          <div className="auth-input">
            <input
              id="autor"
              name="autor"
              type="text"
              value={form.autor}
              onChange={handleChange}
              placeholder="Ej: Antoine de Saint-Exupéry"
              required
            />
          </div>

          <fieldset className="tipo-fieldset">
            <legend>Categoría</legend>
            <div className="custom-select custom-select-wrap">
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

          <label className="checkbox-row" htmlFor="disponible">
            <input
              id="disponible"
              name="disponible"
              type="checkbox"
              checked={form.disponible}
              onChange={handleChange}
            />
            Disponible
          </label>

          {mensaje.texto && (
            <p
              className={mensaje.error ? "auth-error" : "auth-success"}
              role="alert"
              aria-live="assertive"
            >
              {mensaje.texto}
            </p>
          )}

          <button
            className="auth-button"
            type="submit"
            disabled={loading}
            aria-busy={loading}
            aria-label={loading ? "Creando libro, por favor espere" : undefined}
          >
            {loading ? "Creando..." : "Crear libro"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default CrearLibro;