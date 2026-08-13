import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { BookOpen, Search, X, Mic, MicOff, BookMarked, Sparkles, Plus, Edit3, Trash2, CheckCircle2 } from "lucide-react";
import { obtenerLibros, actualizarLibro, eliminarLibro } from "../services/bookService";
import { Link, useNavigate } from "react-router-dom";
import { obtenerReconocedorVoz } from "../services/accessibilityService";
import { BookSkeleton } from "../components/Skeleton";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useToast } from "../components/Toast";

const LIBROS_POR_PAGINA = 8;

const CATEGORIAS = [
  "Todos", "Ficción", "Aventura", "Fantasía", "Infantil",
  "Educativo", "Ciencia", "Historia",
];

const CICLOS = ["Todos", "Primer Ciclo", "Segundo Ciclo", "Docentes"];

function FormularioEdicion({ libro, onGuardar, onEliminar, onCancelar }) {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    onGuardar(formData);
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="edit-imagen-libro">Foto / Portada</label>
      <div className="auth-input">
        <input
          id="edit-imagen-libro"
          type="file"
          accept="image/*"
          onChange={cambiarImagen}
        />
      </div>

      {formData.imagen && (
        <div style={{ textAlign: "center", margin: "0.5rem 0" }}>
          <img
            src={formData.imagen}
            alt={`Vista previa de ${formData.titulo}`}
            style={{ maxHeight: "140px", borderRadius: "8px", margin: "0 auto" }}
          />
        </div>
      )}

      <label htmlFor="edit-titulo-libro">Título *</label>
      <div className="auth-input">
        <input
          id="edit-titulo-libro"
          value={formData.titulo || ""}
          onChange={(e) => setField("titulo", e.target.value)}
          required
        />
      </div>

      <label htmlFor="edit-autor-libro">Autor *</label>
      <div className="auth-input">
        <input
          id="edit-autor-libro"
          value={formData.autor || ""}
          onChange={(e) => setField("autor", e.target.value)}
          required
        />
      </div>

      <fieldset className="tipo-fieldset">
        <legend>Categoría</legend>
        <div className="custom-select-wrap">
          {CATEGORIAS.filter((c) => c !== "Todos").map((categoria) => (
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

      <fieldset className="tipo-fieldset">
        <legend>Ciclo Escolar</legend>
        <div className="custom-select-wrap">
          {CICLOS.filter((c) => c !== "Todos").map((ciclo) => (
            <button
              key={ciclo}
              type="button"
              className={`custom-select-option ${formData.ciclo === ciclo ? "selected" : ""}`}
              onClick={() => setField("ciclo", ciclo)}
              aria-pressed={formData.ciclo === ciclo}
            >
              {ciclo}
            </button>
          ))}
        </div>
      </fieldset>

      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", margin: "0.5rem 0" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={formData.esDigital || false}
            onChange={(e) => setField("esDigital", e.target.checked)}
          />
          Material Digital (E-book / Audio)
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={formData.disponible !== false}
            onChange={(e) => setField("disponible", e.target.checked)}
          />
          Disponible en Estantería
        </label>
      </div>

      {formData.esDigital && (
        <>
          <label htmlFor="edit-contenidoDigital">Contenido del Cuento Digital</label>
          <div className="auth-input" style={{ padding: "0.5rem" }}>
            <textarea
              id="edit-contenidoDigital"
              rows={4}
              value={formData.contenidoDigital || ""}
              onChange={(e) => setField("contenidoDigital", e.target.value)}
              placeholder="Escribe aquí el texto legible para lectura en voz alta..."
              style={{ width: "100%", border: "none", outline: "none", resize: "vertical", fontFamily: "inherit" }}
            />
          </div>
        </>
      )}

      <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", marginTop: "1rem" }}>
        {!confirmarBorrado ? (
          <>
            <button
              type="button"
              className="delete-button"
              style={{
                background: "var(--color-danger-50)",
                color: "var(--color-danger-600)",
                border: "1px solid var(--color-danger-600)",
                padding: "0.6rem 1rem",
                borderRadius: "var(--radius-md)",
                fontWeight: "600",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                marginRight: "auto"
              }}
              onClick={() => setConfirmarBorrado(true)}
            >
              <Trash2 size={16} /> Eliminar
            </button>
            <button
              type="button"
              className="reset-button"
              onClick={onCancelar}
              style={{ margin: 0 }}
            >
              Cancelar
            </button>
            <button className="auth-button" type="submit" style={{ marginTop: 0 }}>
              Guardar cambios
            </button>
          </>
        ) : (
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", width: "100%", justifyContent: "space-between" }}>
            <span style={{ color: "var(--color-danger-600)", fontSize: "0.9rem", fontWeight: "600" }}>
              ¿Confirmás eliminar este libro?
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className="reset-button"
                onClick={() => setConfirmarBorrado(false)}
                style={{ margin: 0 }}
              >
                No, cancelar
              </button>
              <button
                type="button"
                style={{
                  background: "var(--color-danger-600)",
                  color: "#fff",
                  padding: "0.6rem 1rem",
                  borderRadius: "var(--radius-md)",
                  fontWeight: "700"
                }}
                onClick={() => onEliminar(formData.id)}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

function Catalog({ usuario }) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [libros, setLibros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todos");
  const [filtroFormato, setFiltroFormato] = useState("todos"); // todos | digital | fisico
  const [filtroCiclo, setFiltroCiclo] = useState("Todos");
  const [paginaActual, setPaginaActual] = useState(1);
  const [libroEditando, setLibroEditando] = useState(null);

  const [escuchando, setEscuchando] = useState(false);
  const [reconocedor, setReconocedor] = useState(null);
  const [anuncioBusqueda, setAnuncioBusqueda] = useState("");

  const esBibliotecario = Boolean(usuario);

  const cargarLibros = useCallback(async () => {
    setCargando(true);
    try {
      const datos = await obtenerLibros();
      setLibros(datos);
    } catch (err) {
      console.error(err);
      showToast("Error al cargar los libros", "error");
    } finally {
      setCargando(false);
    }
  }, [showToast]);

  useEffect(() => {
    cargarLibros();
  }, [cargarLibros]);

  // Búsqueda por Voz
  const toggleEscucha = () => {
    if (escuchando) {
      if (reconocedor) reconocedor.stop();
      setEscuchando(false);
    } else {
      const rec = obtenerReconocedorVoz(
        (transcript) => {
          setBusqueda(transcript);
          setPaginaActual(1);
          showToast(`Buscando por voz: "${transcript}"`, "info");
          setEscuchando(false);
        },
        (error) => {
          console.error("Error en voz:", error);
          showToast("No se detectó la voz. Intentá de nuevo.", "warning");
          setEscuchando(false);
        },
        () => setEscuchando(false)
      );

      if (rec) {
        setReconocedor(rec);
        setEscuchando(true);
        rec.start();
      } else {
        showToast("Reconocimiento de voz no disponible en este navegador.", "warning");
      }
    }
  };

  // Filtrado reactivo
  const librosFiltrados = useMemo(() => {
    const query = busqueda.toLowerCase().trim();
    return libros.filter(({ titulo, autor, categoria, esDigital, ciclo }) => {
      const matchQuery = !query || `${titulo} ${autor} ${categoria}`.toLowerCase().includes(query);
      const matchCat = categoriaSeleccionada === "Todos" || categoria === categoriaSeleccionada;
      const matchFormato =
        filtroFormato === "todos" ||
        (filtroFormato === "digital" && esDigital) ||
        (filtroFormato === "fisico" && !esDigital);
      const matchCiclo = filtroCiclo === "Todos" || ciclo === filtroCiclo;

      return matchQuery && matchCat && matchFormato && matchCiclo;
    });
  }, [libros, busqueda, categoriaSeleccionada, filtroFormato, filtroCiclo]);

  useEffect(() => {
    if (cargando) return;
    if (librosFiltrados.length === 0) {
      setAnuncioBusqueda("No hay resultados");
    } else {
      setAnuncioBusqueda(`Se encontraron ${librosFiltrados.length} ${librosFiltrados.length === 1 ? 'libro' : 'libros'}`);
    }
  }, [librosFiltrados, busqueda, cargando]);

  const totalPaginas = Math.ceil(librosFiltrados.length / LIBROS_POR_PAGINA) || 1;

  const librosPaginados = useMemo(() => {
    const ultimo = paginaActual * LIBROS_POR_PAGINA;
    return librosFiltrados.slice(ultimo - LIBROS_POR_PAGINA, ultimo);
  }, [librosFiltrados, paginaActual]);

  const handleGuardarLibro = async (formData) => {
    try {
      const actualizados = await actualizarLibro(formData);
      setLibros(actualizados);
      setLibroEditando(null);
      showToast("¡Libro actualizado con éxito!", "success");
    } catch (e) {
      console.error(e);
      showToast("Error al guardar los cambios", "error");
    }
  };

  const handleEliminarLibro = async (id) => {
    try {
      const actualizados = await eliminarLibro(id);
      setLibros(actualizados);
      setLibroEditando(null);
      showToast("Libro eliminado correctamente", "info");
    } catch (e) {
      console.error(e);
      showToast("Error al eliminar libro", "error");
    }
  };

  const handleResetFilters = () => {
    setBusqueda("");
    setCategoriaSeleccionada("Todos");
    setFiltroFormato("todos");
    setFiltroCiclo("Todos");
    setPaginaActual(1);
  };

  return (
    <div className="catalog-page">
      {/* Región viva de anuncio para lectores de pantalla */}
      <div id="status-busqueda" className="sr-only" role="status" aria-live="assertive" aria-atomic="true">
        {anuncioBusqueda}
      </div>

      <div className="section-header-row">
        <div className="section-title-wrap">
          <h2>
            <BookOpen className="stat-icon-blue" style={{ width: "32px", height: "32px", borderRadius: "8px", padding: "4px" }} aria-hidden="true" />
            Catálogo de Lectura
          </h2>
          <p>Explorá libros impresos, cuentos digitales y material educativo curado para cada ciclo.</p>
        </div>

        {esBibliotecario && (
          <Link to="/create-book" className="btn-hero-primary" style={{ background: "var(--color-primary-600)", color: "#fff" }}>
            <Plus size={18} aria-hidden="true" />
            <span>Agregar Libro</span>
          </Link>
        )}
      </div>

      {/* Barra de Búsqueda */}
      <div className="catalog-search-bar">
        <Search size={20} color="var(--color-text-light)" aria-hidden="true" />
        <input
          type="search"
          placeholder={escuchando ? "Escuchando... di un título o autor" : "Buscar por título, autor o tema..."}
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setPaginaActual(1);
          }}
          aria-label="Buscar en el catálogo"
          aria-describedby="status-busqueda"
        />
        {busqueda && (
          <button
            type="button"
            className="search-action-btn"
            onClick={() => setBusqueda("")}
            aria-label="Limpiar texto de búsqueda"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={toggleEscucha}
          className={`search-action-btn ${escuchando ? "listening" : ""}`}
          aria-label={escuchando ? "Detener micrófono de búsqueda por voz" : "Buscar por comando de voz"}
          title="Búsqueda por voz"
        >
          {escuchando ? <MicOff size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
        </button>
      </div>

      {/* Filtros de Categorías */}
      <div className="filter-pills-row" role="group" aria-label="Filtrar por categoría">
        {CATEGORIAS.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-pill ${categoriaSeleccionada === cat ? "active" : ""}`}
            onClick={() => {
              setCategoriaSeleccionada(cat);
              setPaginaActual(1);
            }}
            aria-pressed={categoriaSeleccionada === cat}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Formato y Ciclo */}
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "1.5rem", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <span style={{ fontSize: "0.85rem", fontWeight: "700", color: "var(--color-text-muted)" }}>Formato:</span>
          <button
            type="button"
            className={`filter-pill ${filtroFormato === "todos" ? "active" : ""}`}
            onClick={() => setFiltroFormato("todos")}
            style={{ padding: "0.35rem 0.75rem", fontSize: "0.8rem" }}
          >
            Todos
          </button>
          <button
            type="button"
            className={`filter-pill ${filtroFormato === "digital" ? "active" : ""}`}
            onClick={() => setFiltroFormato("digital")}
            style={{ padding: "0.35rem 0.75rem", fontSize: "0.8rem" }}
          >
            <span>Digital </span>
            <span className="sr-only">formato audiolibro y texto digital</span>
            <span aria-hidden="true">🎧</span>
          </button>
          <button
            type="button"
            className={`filter-pill ${filtroFormato === "fisico" ? "active" : ""}`}
            onClick={() => setFiltroFormato("fisico")}
            style={{ padding: "0.35rem 0.75rem", fontSize: "0.8rem" }}
          >
            <span>Impreso </span>
            <span className="sr-only">formato libro físico en estantería</span>
            <span aria-hidden="true">📖</span>
          </button>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginLeft: "auto" }}>
          <span style={{ fontSize: "0.85rem", fontWeight: "700", color: "var(--color-text-muted)" }}>Ciclo:</span>
          <select
            value={filtroCiclo}
            onChange={(e) => {
              setFiltroCiclo(e.target.value);
              setPaginaActual(1);
            }}
            style={{
              padding: "0.4rem 0.8rem",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-border)",
              fontFamily: "inherit",
              fontSize: "0.85rem",
              background: "var(--color-surface)",
              color: "var(--color-text-main)"
            }}
            aria-label="Filtrar por ciclo escolar"
          >
            {CICLOS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid de Libros o Skeletons */}
      {cargando ? (
        <div className="books-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <BookSkeleton key={i} />
          ))}
        </div>
      ) : librosFiltrados.length === 0 ? (
        <EmptyState
          title="No hay resultados"
          description="No encontramos libros que coincidan con tu búsqueda. Intentá buscar con otros términos, seleccionando otra categoría o restableciendo los filtros."
          actionText="Restablecer todos los filtros"
          onAction={handleResetFilters}
        />
      ) : (
        <>
          <div className="books-grid">
            {librosPaginados.map((libro) => {
              const disponible = libro.disponible !== false;
              const disponibilidadText = disponible
                ? (libro.esDigital ? "Disponible digitalmente" : "Disponible en biblioteca")
                : "Prestado actualmente";

              return (
                <article
                  key={libro.id}
                  className="book-card"
                  tabIndex={0}
                  aria-label={`Libro: ${libro.titulo}. Autor: ${libro.autor}. Categoría: ${libro.categoria}.${libro.ciclo ? ` Recomendado para: ${libro.ciclo}.` : ""} Estado: ${disponibilidadText}.`}
                >
                  <div aria-hidden="true">
                    <div className="book-cover-container">
                      <img
                        src={libro.imagen || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80"}
                        alt={`Portada del libro ${libro.titulo}`}
                        loading="lazy"
                      />
                      <span
                        className={`book-availability-badge ${disponible ? "badge-available" : "badge-unavailable"}`}
                      >
                        <span>{disponible ? "Disponible" : "En préstamo"}</span>
                      </span>
                    </div>

                    <div className="book-info">
                      <h3 className="book-title">{libro.titulo}</h3>
                      <p className="book-author">Por {libro.autor}</p>

                      <div className="book-tags">
                        <span className="book-tag">
                          <span>{libro.categoria}</span>
                        </span>
                        {libro.ciclo && (
                          <span className="book-tag">
                            <span>{libro.ciclo}</span>
                          </span>
                        )}
                        {libro.esDigital && (
                          <span className="book-tag tag-digital">
                            <span>Digital / Audio</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="book-actions">
                    <Link
                      to={`/viewer/${libro.id}`}
                      className="btn-read-digital"
                      aria-label={`${libro.esDigital ? "Leer y escuchar cuento digital" : "Ver detalles de libro impreso"}: ${libro.titulo}`}
                    >
                      <BookMarked size={16} aria-hidden="true" />
                      <span>{libro.esDigital ? "Leer / Escuchar" : "Ver Ficha"}</span>
                    </Link>

                    {esBibliotecario && (
                      <button
                        type="button"
                        className="btn-edit-book"
                        onClick={() => setLibroEditando(libro)}
                        aria-label={`Editar información del libro ${libro.titulo}`}
                        title="Editar libro"
                      >
                        <Edit3 size={18} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Paginación */}
          {totalPaginas > 1 && (
            <nav className="pagination" aria-label="Páginas del catálogo">
              <button
                type="button"
                className="page-btn"
                onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                disabled={paginaActual === 1}
                aria-label="Página anterior"
              >
                <span aria-hidden="true">←</span>
              </button>
              {Array.from({ length: totalPaginas }).map((_, i) => (
                <button
                  key={i + 1}
                  type="button"
                  className={`page-btn ${paginaActual === i + 1 ? "active" : ""}`}
                  onClick={() => setPaginaActual(i + 1)}
                  aria-label={`Página ${i + 1}`}
                  aria-current={paginaActual === i + 1 ? "page" : undefined}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                className="page-btn"
                onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}
                disabled={paginaActual === totalPaginas}
                aria-label="Página siguiente"
              >
                <span aria-hidden="true">→</span>
              </button>
            </nav>
          )}
        </>
      )}

      {/* Modal Accesible de Edición */}
      <Modal
        isOpen={Boolean(libroEditando)}
        onClose={() => setLibroEditando(null)}
        title={libroEditando ? `Editar: ${libroEditando.titulo}` : "Editar Libro"}
      >
        {libroEditando && (
          <FormularioEdicion
            libro={libroEditando}
            onGuardar={handleGuardarLibro}
            onEliminar={handleEliminarLibro}
            onCancelar={() => setLibroEditando(null)}
          />
        )}
      </Modal>
    </div>
  );
}

export default Catalog;