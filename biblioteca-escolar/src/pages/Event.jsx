import { useState, useEffect, useCallback } from "react";
import { CalendarPlus, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { crearEvento, obtenerUbicaciones, obtenerTiposActividad } from "../services/eventService";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useToast } from "../components/Toast";

const FORM_INICIAL = {
  titulo: "",
  fecha: null,
  hora: null,
  lugar: "",
  participantes: "",
  tipo: "Lectura",
  descripcion: ""
};

function CrearEvento({ usuario }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState(FORM_INICIAL);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [tiposEvento, setTiposEvento] = useState(["Lectura", "Taller", "Evento"]);
  const [ubicaciones, setUbicaciones] = useState([]);

  useEffect(() => {
    const cargarLookups = async () => {
      try {
        const [locs, types] = await Promise.all([
          obtenerUbicaciones(),
          obtenerTiposActividad()
        ]);
        setUbicaciones(locs);
        setTiposEvento(types);
      } catch (e) {
        console.error("Error al cargar salas y tipos:", e);
      }
    };
    cargarLookups();
  }, []);

  const setField = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.titulo.trim()) {
      setErrorMsg("El título del evento es obligatorio.");
      showToast("Ingresá un título para la actividad.", "warning");
      return;
    }

    if (!form.fecha) {
      setErrorMsg("Debés seleccionar una fecha.");
      showToast("Seleccioná la fecha del evento.", "warning");
      return;
    }

    if (!form.lugar) {
      setErrorMsg("Debés seleccionar la sala o ubicación escolar.");
      showToast("Seleccioná la ubicación en la escuela.", "warning");
      return;
    }

    const hoyLocal = new Date();
    const esHoy =
      form.fecha.getDate() === hoyLocal.getDate() &&
      form.fecha.getMonth() === hoyLocal.getMonth() &&
      form.fecha.getFullYear() === hoyLocal.getFullYear();

    if (esHoy && form.hora) {
      const horasSeleccionadas = form.hora.getHours();
      const minutosSeleccionados = form.hora.getMinutes();
      const horasActuales = hoyLocal.getHours();
      const minutosActuales = hoyLocal.getMinutes();

      if (horasSeleccionadas < horasActuales || (horasSeleccionadas === horasActuales && minutosSeleccionados < minutosActuales)) {
        setErrorMsg("El horario seleccionado ya pasó para el día de hoy.");
        showToast("El horario ya pasó para hoy.", "warning");
        return;
      }
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const resultado = await crearEvento({
        titulo: form.titulo.trim(),
        fecha: form.fecha.toISOString().split("T")[0],
        horario: form.hora ? form.hora.toTimeString().slice(0, 5) : "09:00",
        lugar: form.lugar,
        participantes: form.participantes,
        tipo: form.tipo,
        descripcion: form.descripcion.trim(),
      });

      setLoading(false);

      if (resultado.ok) {
        showToast("¡Actividad agendada con éxito!", "success");
        navigate("/activity");
      } else {
        setErrorMsg(resultado.mensaje || "Error al crear el evento.");
        showToast("Error al guardar la actividad.", "error");
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setErrorMsg("Ocurrió un error inesperado al conectar.");
      showToast("Error de conexión al guardar", "error");
    }
  };

  if (!usuario) {
    return (
      <div className="auth-page">
        <section className="auth-card" style={{ maxWidth: "520px", textAlign: "center" }}>
          <CalendarPlus className="auth-icon" style={{ margin: "0 auto 1rem" }} />
          <h2 style={{ fontSize: "1.4rem", margin: "0 0 0.5rem" }}>Acceso Restringido</h2>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
            Debés iniciar sesión con tu cuenta para poder programar y crear nuevas actividades escolares.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
            <Link to="/login" className="btn-hero-primary" style={{ padding: "0.6rem 1.2rem" }}>
              Iniciar Sesión
            </Link>
            <Link to="/activity" className="back-link-btn">
              Volver a Actividades
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <section className="auth-card" style={{ maxWidth: "560px" }} aria-labelledby="titulo-crear-evento">
        <div style={{ marginBottom: "1rem" }}>
          <Link to="/activity" className="back-link-btn" aria-label="Volver a actividades">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Volver</span>
          </Link>
        </div>

        <div className="auth-header">
          <CalendarPlus className="auth-icon" aria-hidden="true" />
          <h2 id="titulo-crear-evento" style={{ fontSize: "1.5rem", margin: "0 0 0.4rem" }}>Nueva Actividad Escolar</h2>
          <p style={{ color: "var(--color-text-muted)", margin: 0, fontSize: "0.9rem" }}>
            Programá un taller, club de lectura o encuentro en la escuela.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="titulo">Título de la actividad *</label>
          <div className="auth-input">
            <input
              id="titulo"
              type="text"
              value={form.titulo}
              onChange={(e) => setField("titulo", e.target.value)}
              placeholder="Ej: Taller de Cuentacuentos"
              required
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label htmlFor="fecha">Fecha *</label>
              <div className="auth-input">
                <DatePicker
                  customInput={<input id="fecha" aria-label="Fecha del evento" />}
                  selected={form.fecha}
                  onChange={(date) => setField("fecha", date)}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="dd/mm/aaaa"
                  minDate={new Date()}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="hora">Horario</label>
              <div className="auth-input">
                <DatePicker
                  customInput={<input id="hora" aria-label="Horario del evento" />}
                  selected={form.hora}
                  onChange={(date) => setField("hora", date)}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={15}
                  timeCaption="Hora"
                  dateFormat="HH:mm"
                  placeholderText="hh:mm"
                />
              </div>
            </div>
          </div>

          <label htmlFor="lugar">Ubicación / Aula en la Escuela *</label>
          <div className="auth-input">
            <select
              id="lugar"
              value={form.lugar}
              onChange={(e) => setField("lugar", e.target.value)}
              required
            >
              <option value="">Seleccioná un espacio</option>
              {ubicaciones.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <label htmlFor="participantes">Límite de Participantes</label>
          <div className="auth-input">
            <input
              id="participantes"
              type="number"
              min="1"
              value={form.participantes}
              onChange={(e) => setField("participantes", e.target.value.replace(/\D/g, ""))}
              placeholder="Ej: 30"
            />
          </div>

          <fieldset className="tipo-fieldset">
            <legend>Tipo de Evento</legend>
            <div className="custom-select-wrap">
              {tiposEvento.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`custom-select-option ${form.tipo === t ? "selected" : ""}`}
                  onClick={() => setField("tipo", t)}
                  aria-pressed={form.tipo === t}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>

          <label htmlFor="descripcion">Descripción de la Actividad</label>
          <div className="auth-input" style={{ padding: "0.5rem" }}>
            <textarea
              id="descripcion"
              rows={3}
              value={form.descripcion}
              onChange={(e) => setField("descripcion", e.target.value)}
              placeholder="Detalles sobre qué se hará en el taller o lectura..."
              style={{ width: "100%", border: "none", outline: "none", resize: "vertical", fontFamily: "inherit" }}
            />
          </div>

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
            {loading ? "Publicando actividad..." : "Agendar Actividad"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default CrearEvento;