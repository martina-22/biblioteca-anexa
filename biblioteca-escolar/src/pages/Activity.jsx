import {
  CalendarDays, Clock, MapPin, Users, Search, X,
} from "lucide-react";
import { Link } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { obtenerEventos, actualizarEvento, eliminarEvento } from "../services/eventService";

const EVENTOS_POR_PAGINA = 6;
const TIPOS_EVENTO = ["Lectura", "Taller", "Evento"];

const formatearFecha = (fecha) =>
  new Date(fecha + "T00:00:00").toLocaleDateString("es-AR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

function FormularioEdicion({ evento, onGuardar, onEliminar, primerCampoRef }) {
  const [formData, setFormData] = useState({ ...evento });
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);

  const setField = useCallback((campo, valor) =>
    setFormData((prev) => ({ ...prev, [campo]: valor })),
  []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    onGuardar(formData);
  }, [onGuardar, formData]);

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>

      <label htmlFor="titulo-evento">Título</label>
      <div className="auth-input">
        <input
          ref={primerCampoRef}
          id="titulo-evento"
          value={formData.titulo}
          onChange={(e) => setField("titulo", e.target.value)}
          required
        />
      </div>

      <label htmlFor="fecha-evento">Fecha</label>
      <div className="auth-input">
        <DatePicker
          customInput={<input id="fecha-evento" aria-label="Fecha del evento" />}
          selected={formData.fecha ? new Date(formData.fecha + "T00:00:00") : null}
          onChange={(date) => setField("fecha", date.toISOString().split("T")[0])}
          dateFormat="dd/MM/yyyy"
          placeholderText="Seleccione una fecha"
          className="custom-datepicker"
          popperPlacement="bottom-end"
          showPopperArrow={false}
          todayButton="Hoy"
          minDate={new Date()}
        />
      </div>

      <label htmlFor="hora-evento">Hora</label>
      <div className="auth-input">
        <DatePicker
          customInput={<input id="hora-evento" aria-label="Hora del evento" />}
          selected={formData.hora ? new Date(`2000-01-01T${formData.hora}`) : null}
          onChange={(date) => setField("hora", date.toTimeString().slice(0, 5))}
          showTimeSelect
          showTimeSelectOnly
          timeIntervals={15}
          timeCaption="Hora"
          dateFormat="HH:mm"
          className="custom-datepicker"
          popperPlacement="bottom-end"
          showPopperArrow={false}
        />
      </div>

      <label htmlFor="lugar-evento">Lugar</label>
      <div className="auth-input">
        <input
          id="lugar-evento"
          value={formData.lugar}
          onChange={(e) => setField("lugar", e.target.value)}
          required
        />
      </div>

      <label htmlFor="participantes-evento">Participantes</label>
      <div className="auth-input">
        <input
          id="participantes-evento"
          type="number"
          min="1"
          value={formData.participantes}
          onChange={(e) => setField("participantes", e.target.value.replace(/\D/g, ""))}
        />
      </div>

      <fieldset className="tipo-fieldset">
        <legend>Tipo de evento</legend>
        <div className="custom-select">
          {TIPOS_EVENTO.map((tipo) => (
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

function Activity() {
  const [eventos, setEventos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);
  const [eventoEditando, setEventoEditando] = useState(null);
  const [anuncio, setAnuncio] = useState("");

  const botonQueAbrioModal = useRef(null);
  const primerCampoModal   = useRef(null);
  const anuncioBusquedaRef = useRef(null);

  const usuario = useMemo(
    () => JSON.parse(localStorage.getItem("usuarioLogueado")),
    []
  );

  useEffect(() => { setEventos(obtenerEventos()); }, []);

  useEffect(() => {
    if (!eventoEditando) {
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
  }, [eventoEditando]);

  useEffect(() => {
    if (eventoEditando && primerCampoModal.current) {
      primerCampoModal.current.focus();
    }
  }, [eventoEditando]);

  const eventosFiltrados = useMemo(() => {
    const query = busqueda.toLowerCase();
    return eventos.filter(({ titulo, lugar, tipo }) =>
      `${titulo} ${lugar} ${tipo}`.toLowerCase().includes(query)
    );
  }, [eventos, busqueda]);

  useEffect(() => {
    if (!anuncioBusquedaRef.current) return;
    anuncioBusquedaRef.current.textContent =
      eventosFiltrados.length === 0 && busqueda.trim()
        ? `No se encontraron eventos para "${busqueda}".`
        : "";
  }, [eventosFiltrados, busqueda]);

  const totalPaginas = Math.ceil(eventosFiltrados.length / EVENTOS_POR_PAGINA);

  const eventosPaginados = useMemo(() => {
    const ultimo = paginaActual * EVENTOS_POR_PAGINA;
    return eventosFiltrados.slice(ultimo - EVENTOS_POR_PAGINA, ultimo);
  }, [eventosFiltrados, paginaActual]);

  const handleBusqueda = (e) => {
    setBusqueda(e.target.value);
    setPaginaActual(1);
  };

  const abrirModalEdicion = useCallback((evento, boton) => {
    if (!usuario) return;
    botonQueAbrioModal.current = boton;
    setEventoEditando(evento);
  }, [usuario]);

  const cerrarModal = useCallback(() => {
    setEventoEditando(null);
    setTimeout(() => botonQueAbrioModal.current?.focus(), 0);
  }, []);

  const handleGuardar = useCallback((formData) => {
    setEventos(actualizarEvento(formData));
    setAnuncio("Evento guardado correctamente.");
    cerrarModal();
  }, [cerrarModal]);

  const handleEliminar = useCallback((id) => {
    setEventos(eliminarEvento(id));
    setAnuncio("Evento eliminado.");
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
    <div className="activity-page">
      <h1 className="sr-only">Actividades y Eventos – Biblioteca Escolar</h1>

      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {anuncio}
      </p>

      <section className="activity-card" aria-labelledby="titulo-actividades">
        <div className="activity-header">
          <h2 id="titulo-actividades" className="section-title">
            <CalendarDays className="section-icon" aria-hidden="true" />
            Actividades y Eventos
          </h2>
          {usuario && (
            <Link to="/create-event" className="add-activity-button">
              Agregar Evento
            </Link>
          )}
        </div>

        <label htmlFor="buscador-eventos" className="search-box">
          <Search className="search-icon" aria-hidden="true" />
          <span className="sr-only">Buscar evento</span>
          <input
            id="buscador-eventos"
            type="search"
            placeholder="Buscar por título, lugar o tipo..."
            value={busqueda}
            onChange={handleBusqueda}
          />
        </label>
        <p
          ref={anuncioBusquedaRef}
          className="catalog-empty"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        />

        {eventosPaginados.length > 0 && (
          <ul className="activity-grid" role="list" aria-label="Lista de eventos">
            {eventosPaginados.map((evento) => (
              <li key={evento.id ?? evento.titulo}>
                <article
                  className={`event-card ${usuario ? "editable-card" : ""}`}
                  aria-label={
                    usuario
                      ? `Editar evento: ${evento.titulo}, ${evento.tipo}, ${formatearFecha(evento.fecha)}, ${evento.hora} horas, lugar: ${evento.lugar}, ${evento.participantes} participantes`
                      : `${evento.titulo}, ${evento.tipo}, ${formatearFecha(evento.fecha)}, ${evento.hora} horas, lugar: ${evento.lugar}, ${evento.participantes} participantes`
                  }
                  onClick={(e) => abrirModalEdicion(evento, e.currentTarget)}
                  role="article"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (!usuario) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      abrirModalEdicion(evento, e.currentTarget);
                    }
                  }}
                >
                  <div className="event-header">
                    <p className="event-title" aria-hidden="true">{evento.titulo}</p>
                    <span
                      className={`event-tag tag-${evento.tipo.toLowerCase()}`}
                      aria-hidden="true"
                    >
                      {evento.tipo}
                    </span>
                  </div>
                  <p aria-hidden="true"><CalendarDays className="event-icon" aria-hidden="true" />{formatearFecha(evento.fecha)}</p>
                  <p aria-hidden="true"><Clock         className="event-icon" aria-hidden="true" />{evento.hora} hrs</p>
                  <p aria-hidden="true"><MapPin        className="event-icon" aria-hidden="true" />{evento.lugar}</p>
                  <p aria-hidden="true"><Users         className="event-icon" aria-hidden="true" />{evento.participantes} participantes</p>
                </article>
              </li>
            ))}
          </ul>
        )}

        {totalPaginas > 1 && (
          <nav className="pagination" aria-label="Paginación de eventos">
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

      {eventoEditando && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-evento"
          onKeyDown={handleModalKeyDown}
          onClick={(e) => e.target === e.currentTarget && cerrarModal()}
        >
          <div className="modal-card">
            <div className="modal-header">
              <h2 id="titulo-modal-evento">Editar evento</h2>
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
              evento={eventoEditando}
              onGuardar={handleGuardar}
              onEliminar={handleEliminar}
              primerCampoRef={primerCampoModal}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Activity;
