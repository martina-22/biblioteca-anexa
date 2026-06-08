import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { obtenerLibros, actualizarLibro, eliminarLibro } from "../services/bookService";
import { Link } from "react-router-dom";

const LIBROS_POR_PAGINA = 10;

const CATEGORIAS = [
  "Ficción", "Aventura", "Fantasía", "Infantil",
  "Educativo", "Ciencia", "Historia",
];

function FormularioEdicion({ libro, onGuardar, onEliminar, primerCampoRef }) {
  const [formData, setFormData] = useState({ ...libro });
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);

  const setField = useCallback((campo, valor) =>
    setFormData((prev) => ({ ...prev, [campo]: valor })),
  []);

  const cambiarImagen = useCallback((e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onloadend = () => setField("imagen", lector.result);
    lector.readAsDataURL(archivo);
  }, [setField]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    onGuardar(formData);
  }, [onGuardar, formData]);

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>

      <label htmlFor="imagen-libro">Imagen</label>
      <div className="auth-input">
        <input
          ref={primerCampoRef}
          id="imagen-libro"
          type="file"
          accept="image/*"
          onChange={cambiarImagen}
        />
      </div>

      {formData.imagen && (
        <img
          className="book-preview"
          src={formData.imagen}
          alt={`Vista previa de ${formData.titulo}`}
        />
      )}

      <label htmlFor="titulo-libro">Título</label>
      <div className="auth-input">
        <input
          id="titulo-libro"
          value={formData.titulo}
          onChange={(e) => setField("titulo", e.target.value)}
          required
        />
      </div>

      <label htmlFor="autor-libro">Autor</label>
      <div className="auth-input">
        <input
          id="autor-libro"
          value={formData.autor}
          onChange={(e) => setField("autor", e.target.value)}
          required
        />
      </div>

      <fieldset className="tipo-fieldset">
        <legend>Categoría</legend>
        <div className="custom-select custom-select-wrap">
          {CATEGORIAS.map((categoria) => (
            <button
              key={categoria}
              type="button"
              className={`custom-select-option ${formData.categoria === categoria ? "selected" : ""}`}
              onClick={() => setField("categoria", categoria)}
              aria-pressed={formData.categoria === categoria}
            >
              {categoria}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="checkbox-row" htmlFor="disponible">
        <input
          id="disponible"
          className="available-checkbox"
          type="checkbox"
          checked={formData.disponible}
          onChange={(e) => setField("disponible", e.target.checked)}
        />
        Disponible
      </label>

      <div className="modal-actions">
        <button className="auth-button" type="submit">
          Guardar cambios
        </button>

        {!confirmarBorrado ? (
          <button
            className="delete-button"
            type="button"
            onClick={() => setConfirmarBorrado(true)}
          >
            Eliminar
          </button>
        ) : (
          <button
            className="delete-button"
            type="button"
            onClick={() => onEliminar(formData.id)}
          >
            Eliminar
          </button>
        )}
      </div>
        {confirmarBorrado && (
          <div
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmar"
            onClick={(e) => e.target === e.currentTarget && setConfirmarBorrado(false)}
          >
            <div className="modal-card" style={{ marginTop: "20vh" }}>
              <div className="modal-header">
                <h2 id="titulo-confirmar">Confirmar eliminación</h2>
              </div>
              <p>¿Eliminar este elemento? Esta acción no se puede deshacer.</p>
              <div className="modal-actions">
                <button
                  type="button"
                  className="delete-button"
                  onClick={() => onEliminar(formData.id)}
                >
                  Confirmar eliminación
                </button>
                <button
                  type="button"
                  className="modal-cancel-button"
                  onClick={() => setConfirmarBorrado(false)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
    </form>
  );
}


function Catalogo() {
  const [libros, setLibros] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);
  const [libroEditando, setLibroEditando] = useState(null);
  const [anuncio, setAnuncio] = useState("");

  const botonQueAbrioModal = useRef(null);
  const primerCampoModal   = useRef(null);
  const anuncioRef         = useRef(null);

  const usuario = useMemo(
    () => JSON.parse(localStorage.getItem("usuarioLogueado")),
    []
  );

  useEffect(() => { setLibros(obtenerLibros()); }, []);


  useEffect(() => {
    if (!libroEditando) {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      return;
    }
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [libroEditando]);


  useEffect(() => {
    if (libroEditando && primerCampoModal.current) {
      primerCampoModal.current.focus();
    }
  }, [libroEditando]);

  const librosFiltrados = useMemo(() => {
    const query = busqueda.toLowerCase();
    return libros.filter(({ titulo, autor, categoria }) =>
      `${titulo} ${autor} ${categoria}`.toLowerCase().includes(query)
    );
  }, [libros, busqueda]);


  useEffect(() => {
    if (!anuncioRef.current) return;
    anuncioRef.current.textContent =
      librosFiltrados.length === 0 && busqueda.trim()
        ? `No se encontraron libros para "${busqueda}".`
        : "";

  }, [librosFiltrados, busqueda]);

  const totalPaginas = Math.ceil(librosFiltrados.length / LIBROS_POR_PAGINA);

  const librosPaginados = useMemo(() => {
    const ultimo = paginaActual * LIBROS_POR_PAGINA;
    return librosFiltrados.slice(ultimo - LIBROS_POR_PAGINA, ultimo);
  }, [librosFiltrados, paginaActual]);

  const handleBusqueda = (e) => {
    setBusqueda(e.target.value);
    setPaginaActual(1);
  };

  const abrirModalEdicion = useCallback((libro, boton) => {
    if (!usuario) return;
    botonQueAbrioModal.current = boton;
    setLibroEditando(libro);
  }, [usuario]);


  const cerrarModal = useCallback(() => {
    setLibroEditando(null);
    setTimeout(() => botonQueAbrioModal.current?.focus(), 0);
  }, []);

  const handleGuardar = useCallback((formData) => {
    setLibros(actualizarLibro(formData));
    setAnuncio("Libro guardado correctamente.");
    cerrarModal();
  }, [cerrarModal]);

  const handleEliminar = useCallback((id) => {
    setLibros(eliminarLibro(id));
    setAnuncio("Libro eliminado.");
    cerrarModal();
  }, [cerrarModal]);


  const handleModalKeyDown = (e) => {
    if (e.key === "Escape") { cerrarModal(); return; }
    if (e.key !== "Tab") return;

    const focusables = e.currentTarget.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const primero = focusables[0];
    const ultimo  = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    } else {
      if (document.activeElement === ultimo)  { e.preventDefault(); primero.focus(); }
    }
  };

  return (
    <main className="catalog-page">
      <h1 className="sr-only">Catálogo Digital – Biblioteca Escolar</h1>


      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {anuncio}
      </p>

      <section className="catalog-card" aria-labelledby="titulo-catalogo">
        <div className="catalog-header">
          <h2 id="titulo-catalogo" className="section-title">
            <BookOpen className="section-icon" aria-hidden="true" />
            Catálogo Digital
          </h2>
          {usuario && (
            <Link to="/create-book" className="add-book-button">
              Agregar Libro
            </Link>
          )}
        </div>

        <label htmlFor="buscador" className="search-box">
          <Search className="search-icon" aria-hidden="true" />
          <span className="sr-only">Buscar libro</span>
          <input
            id="buscador"
            type="search"
            placeholder="Buscar por título, autor o categoría..."
            value={busqueda}
            onChange={handleBusqueda}
          />
        </label>

        <p
          ref={anuncioRef}
          className="catalog-empty"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        />

        {librosPaginados.length > 0 && (
          <ul className="book-grid" role="list" aria-label="Lista de libros">
            {librosPaginados.map((libro) => (
              <li key={libro.id ?? libro.titulo}>
                <article
                  className={`book-card ${usuario ? "editable-card" : ""}`}
                  aria-label={`${libro.titulo} de ${libro.autor}`}
                  onClick={(e) => abrirModalEdicion(libro, e.currentTarget)}
                  role={usuario ? "button" : undefined}
                  tabIndex={usuario ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (!usuario) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      abrirModalEdicion(libro, e.currentTarget);
                    }
                  }}
                >
                  <div className="book-image-wrapper">
                    {libro.imagen ? (
                      <img src={libro.imagen} alt={`Portada de ${libro.titulo}`} />
                    ) : (
                      <div className="not-available" aria-hidden="true">No Disponible</div>
                    )}
                  </div>
                  <h3>{libro.titulo}</h3>
                  <p>{libro.autor}</p>
                  <div className="book-tags">
                    <span className="book-tag">{libro.categoria}</span>
                    <span
                      className={`book-status ${libro.disponible ? "status-available" : "status-unavailable"}`}
                    >
                      {libro.disponible ? "Disponible" : "No disponible"}
                    </span>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}

        {totalPaginas > 1 && (
          <nav className="pagination" aria-label="Paginación del catálogo">
            <button
              type="button"
              onClick={() => setPaginaActual((p) => Math.max(p - 1, 1))}
              disabled={paginaActual === 1}
              aria-label="Página anterior"
            >
              Anterior
            </button>
            <span aria-live="polite" aria-atomic="true">
              Página {paginaActual} de {totalPaginas}
            </span>
            <button
              type="button"
              onClick={() => setPaginaActual((p) => Math.min(p + 1, totalPaginas))}
              disabled={paginaActual === totalPaginas}
              aria-label="Página siguiente"
            >
              Siguiente
            </button>
          </nav>
        )}
      </section>

      {libroEditando && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal"
          onKeyDown={handleModalKeyDown}
          onClick={(e) => e.target === e.currentTarget && cerrarModal()}
        >
          <div className="modal-card">
            <div className="modal-header">
              <h2 id="titulo-modal">Editar libro</h2>
              <button
                className="modal-close-button"
                type="button"
                onClick={cerrarModal}
                aria-label="Cerrar modal de edición"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <FormularioEdicion
              libro={libroEditando}
              onGuardar={handleGuardar}
              onEliminar={handleEliminar}
              primerCampoRef={primerCampoModal}
            />
          </div>
        </div>
      )}
    </main>
  );
}

export default Catalogo;