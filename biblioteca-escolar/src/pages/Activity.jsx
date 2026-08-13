import { useEffect, useState, useMemo, useCallback } from "react";
import {
  CalendarDays, Clock, MapPin, Users, Search, X, Plus, Edit3, Trash2
} from "lucide-react";
import { Link } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  obtenerEventos,
  actualizarEvento,
  eliminarEvento,
  obtenerUbicaciones,
  obtenerTiposActividad
} from "../services/eventService";
import {
  formatearFechaAccesible,
  formatearHoraAccesible,
  formatearFechaVisual
} from "../services/accessibilityService";
import { EventSkeleton } from "../components/Skeleton";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useToast } from "../components/Toast";

const EVENTOS_POR_PAGINA = 6;

function FormularioEdicionEvento({ evento, onGuardar, onEliminar, onCancelar, ubicaciones, tipos }) {
  const [formData, setFormData] = useState({ ...evento });
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const setField = useCallback((campo, valor) =>
    setFormData((prev) => ({ ...prev, [campo]: valor })),
  []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const ahora = new Date();
    const hoy = ahora.toISOString().split("T")[0];
    const horas = String(ahora.getHours()).padStart(2, "0");
    const minutos = String(ahora.getMinutes()).padStart(2, "0");
    const horaActual = `${horas}:${minutos}`;

    if (formData.fecha < hoy) {
      setErrorMsg("No podés programar un evento en una fecha pasada.");
      return;
    }
    if (formData.fecha === hoy && formData.hora && formData.hora < horaActual) {
      setErrorMsg("El horario seleccionado ya pasó para el día de hoy.");
      return;
    }

    setErrorMsg("");
    onGuardar(formData);
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="edit-titulo-evento">Título del Evento *</label>
      <div className="auth-input">
        <input
          id="edit-titulo-evento"
          value={formData.titulo || ""}
          onChange={(e) => setField("titulo", e.target.value)}
          required
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <div>
          <label htmlFor="edit-fecha-evento">Fecha *</label>
          <div className="auth-input">
            <DatePicker
              customInput={<input id="edit-fecha-evento" aria-label="Fecha del evento" />}
              selected={formData.fecha ? new Date(formData.fecha + "T00:00:00") : null}
              onChange={(date) => setField("fecha", date ? date.toISOString().split("T")[0] : "")}
              dateFormat="dd/MM/yyyy"
              placeholderText="dd/mm/aaaa"
              minDate={new Date()}
            />
          </div>
        </div>

        <div>
          <label htmlFor="edit-hora-evento">Hora *</label>
          <div className="auth-input">
            <DatePicker
              customInput={<input id="edit-hora-evento" aria-label="Hora del evento" />}
              selected={formData.hora ? new Date(`2000-01-01T${formData.hora}`) : null}
              onChange={(date) => setField("hora", date ? date.toTimeString().slice(0, 5) : "")}
              showTimeSelect
              showTimeSelectOnly
              timeIntervals={15}
              timeCaption="Hora"
              dateFormat="HH:mm"
            />
          </div>
        </div>
      </div>

      <label htmlFor="edit-lugar-evento">Ubicación escolar *</label>
      <div className="auth-input">
        <select
          id="edit-lugar-evento"
          value={formData.lugar || ""}
          onChange={(e) => setField("lugar", e.target.value)}
          required
        >
          <option value="">Seleccioná una sala o espacio</option>
          {ubicaciones.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <label htmlFor="edit-participantes-evento">Límite de Participantes</label>
      <div className="auth-input">
        <input
          id="edit-participantes-evento"
          type="number"
          min="1"
          value={formData.participantes || ""}
          onChange={(e) => setField("participantes", e.target.value.replace(/\D/g, ""))}
          placeholder="Ej: 25"
        />
      </div>

      <fieldset className="tipo-fieldset">
        <legend>Tipo de Actividad</legend>
        <div className="custom-select-wrap">
          {tipos.map((tipo) => (
            <button
              key={tipo}
              type="button"
              className={`custom-select-option ${formData.tipo === tipo ? "selected" : ""}`}
              onClick={() => setField("tipo", tipo)}
              aria-pressed={formData.tipo === tipo}
            >
              {tipo}
            </button>
          ))}
        </div>
      </fieldset>

      <label htmlFor="edit-descripcion-evento">Descripción detallada</label>
      <div className="auth-input" style={{ padding: "0.5rem" }}>
        <textarea
          id="edit-descripcion-evento"
          rows={3}
          value={formData.descripcion || ""}
          onChange={(e) => setField("descripcion", e.target.value)}
          placeholder="Información sobre la actividad o taller..."
          style={{ width: "100%", border: "none", outline: "none", resize: "vertical", fontFamily: "inherit" }}
        />
      </div>

      {errorMsg && (
        <p className="auth-error" role="alert">
          {errorMsg}
        </p>
      )}

      <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", marginTop: "1rem" }}>
        {!confirmarBorrado ? (
          <>
            <button
              type="button"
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
              aria-label="Eliminar este evento"
            >
              <Trash2 size={16} aria-hidden="true" />
              <span>Eliminar</span>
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
              ¿Confirmás eliminar este evento?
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

function Activity({ usuario }) {
  const { showToast } = useToast();
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [tipoSeleccionado, setTipoSeleccionado] = useState("Todos");
  const [paginaActual, setPaginaActual] = useState(1);
  const [eventoEditando, setEventoEditando] = useState(null);

  const [ubicaciones, setUbicaciones] = useState([]);
  const [tiposEvento, setTiposEvento] = useState(["Lectura", "Taller", "Evento"]);
  const [anuncioBusqueda, setAnuncioBusqueda] = useState("");

  const esBibliotecario = Boolean(usuario);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [datos, locs, tps] = await Promise.all([
        obtenerEventos(),
        obtenerUbicaciones(),
        obtenerTiposActividad(),
      ]);
      setEventos(datos);
      setUbicaciones(locs);
      setTiposEvento(tps);
    } catch (err) {
      console.error(err);
      showToast("Error al cargar las actividades", "error");
    } finally {
      setCargando(false);
    }
  }, [showToast]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const eventosFiltrados = useMemo(() => {
    const query = busqueda.toLowerCase().trim();
    return eventos.filter(({ titulo, lugar, tipo, descripcion }) => {
      const matchQuery =
        !query ||
        `${titulo} ${lugar} ${descripcion}`.toLowerCase().includes(query);
      const matchTipo =
        tipoSeleccionado === "Todos" || tipo === tipoSeleccionado;
      return matchQuery && matchTipo;
    });
  }, [eventos, busqueda, tipoSeleccionado]);

  useEffect(() => {
    if (cargando) return;
    if (eventosFiltrados.length === 0) {
      setAnuncioBusqueda("No hay resultados. No se encontraron actividades que coincidan con la búsqueda.");
    } else {
      setAnuncioBusqueda(`Búsqueda actualizada: se encontraron ${eventosFiltrados.length} ${eventosFiltrados.length === 1 ? 'actividad' : 'actividades'} en la agenda.`);
    }
  }, [eventosFiltrados, busqueda, cargando]);

  const totalPaginas = Math.ceil(eventosFiltrados.length / EVENTOS_POR_PAGINA) || 1;

  const eventosPaginados = useMemo(() => {
    const ultimo = paginaActual * EVENTOS_POR_PAGINA;
    return eventosFiltrados.slice(ultimo - EVENTOS_POR_PAGINA, ultimo);
  }, [eventosFiltrados, paginaActual]);

  const handleGuardarEvento = async (formData) => {
    try {
      const actualizados = await actualizarEvento(formData);
      setEventos(actualizados);
      setEventoEditando(null);
      showToast("¡Actividad actualizada con éxito!", "success");
    } catch (e) {
      console.error(e);
      showToast("Error al actualizar la actividad", "error");
    }
  };

  const handleEliminarEvento = async (id) => {
    try {
      const actualizados = await eliminarEvento(id);
      setEventos(actualizados);
      setEventoEditando(null);
      showToast("Actividad eliminada", "info");
    } catch (e) {
      console.error(e);
      showToast("Error al eliminar la actividad", "error");
    }
  };

  return (
    <div className="activities-page">
      {/* Región viva de anuncio para lectores de pantalla */}
      <div id="status-actividades" className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {anuncioBusqueda}
      </div>

      <div className="section-header-row">
        <div className="section-title-wrap">
          <h2>
            <CalendarDays className="stat-icon-amber" style={{ width: "32px", height: "32px", borderRadius: "8px", padding: "4px" }} aria-hidden="true" />
            Agenda y Actividades Escolares
          </h2>
          <p>Descubrí los talleres de narración, clubes de lectura y actividades programadas en la Escuela Anexa.</p>
        </div>

        {esBibliotecario && (
          <Link to="/create-event" className="btn-hero-primary" style={{ background: "var(--color-primary-600)", color: "#fff" }}>
            <Plus size={18} aria-hidden="true" />
            <span>Crear Actividad</span>
          </Link>
        )}
      </div>

      {/* Buscador */}
      <div className="catalog-search-bar">
        <Search size={20} color="var(--color-text-light)" aria-hidden="true" />
        <input
          type="search"
          placeholder="Buscar por nombre de actividad, aula o descripción..."
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setPaginaActual(1);
          }}
          aria-label="Buscar actividades"
          aria-describedby="status-actividades"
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
      </div>

      {/* Filtro por tipo de actividad */}
      <div className="filter-pills-row" role="group" aria-label="Filtrar por tipo de actividad">
        {["Todos", ...tiposEvento].map((tipo) => (
          <button
            key={tipo}
            type="button"
            className={`filter-pill ${tipoSeleccionado === tipo ? "active" : ""}`}
            onClick={() => {
              setTipoSeleccionado(tipo);
              setPaginaActual(1);
            }}
            aria-pressed={tipoSeleccionado === tipo}
          >
            {tipo}
          </button>
        ))}
      </div>

      {/* Grid de Actividades o Skeletons */}
      {cargando ? (
        <div className="activities-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <EventSkeleton key={i} />
          ))}
        </div>
      ) : eventosFiltrados.length === 0 ? (
        <EmptyState
          title="No hay resultados"
          description="No encontramos actividades que coincidan con tu búsqueda. Intentá buscando con otras palabras clave o cambiando el tipo de actividad seleccionado."
          actionText="Ver todas las actividades"
          onAction={() => {
            setBusqueda("");
            setTipoSeleccionado("Todos");
            setPaginaActual(1);
          }}
        />
      ) : (
        <>
          <div className="activities-grid">
            {eventosPaginados.map((evento) => (
              <article
                key={evento.id}
                className="event-card"
                tabIndex={0}
                aria-label={`Actividad: ${evento.titulo}. Fecha: ${formatearFechaAccesible(evento.fecha)}.${evento.hora ? ` Horario: ${formatearHoraAccesible(evento.hora)}.` : ""} Lugar: ${evento.lugar}. Tipo: ${evento.tipo || "Actividad"}.${evento.descripcion ? ` Descripción: ${evento.descripcion}` : ""}`}
              >
                <div aria-hidden="true">
                  <div className="event-header-row">
                    <h3 className="event-title">{evento.titulo}</h3>
                    <span
                      className="event-type-badge"
                    >
                      <span>{evento.tipo || "Actividad"}</span>
                    </span>
                  </div>

                  <div className="event-meta">
                    <div className="event-meta-item">
                      <CalendarDays className="event-meta-icon" />
                      <span>{formatearFechaVisual(evento.fecha)}</span>
                    </div>
                    {evento.hora && (
                      <div className="event-meta-item">
                        <Clock className="event-meta-icon" />
                        <span>{evento.hora} hs</span>
                      </div>
                    )}
                    <div className="event-meta-item">
                      <MapPin className="event-meta-icon" />
                      <span>{evento.lugar}</span>
                    </div>
                    {evento.participantes && (
                      <div className="event-meta-item">
                        <Users className="event-meta-icon" />
                        <span>Cupo: {evento.participantes} participantes</span>
                      </div>
                    )}
                  </div>

                  {evento.descripcion && (
                    <p className="event-description">{evento.descripcion}</p>
                  )}
                </div>

                {esBibliotecario && (
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "auto", paddingTop: "0.75rem", borderTop: "1px solid var(--color-border)" }}>
                    <button
                      type="button"
                      className="btn-edit-book"
                      onClick={() => setEventoEditando(evento)}
                      aria-label={`Editar evento ${evento.titulo}`}
                      title="Editar evento"
                    >
                      <Edit3 size={18} aria-hidden="true" />
                      <span style={{ fontSize: "0.85rem", fontWeight: "600", marginLeft: "0.4rem" }}>Editar</span>
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Paginación */}
          {totalPaginas > 1 && (
            <nav className="pagination" aria-label="Páginas de actividades">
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
        isOpen={Boolean(eventoEditando)}
        onClose={() => setEventoEditando(null)}
        title={eventoEditando ? `Editar: ${eventoEditando.titulo}` : "Editar Evento"}
      >
        {eventoEditando && (
          <FormularioEdicionEvento
            evento={eventoEditando}
            onGuardar={handleGuardarEvento}
            onEliminar={handleEliminarEvento}
            onCancelar={() => setEventoEditando(null)}
            ubicaciones={ubicaciones}
            tipos={tiposEvento}
          />
        )}
      </Modal>
    </div>
  );
}

export default Activity;
