import { useState } from "react";
import { BookPlus, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { crearEvento } from "../services/eventService";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const TIPOS_EVENTO = ["Lectura", "Taller", "Evento"];

const capitalizar = (texto) =>
  texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();

const FORM_INICIAL = {
  titulo: "",
  fecha: null,
  horario: null,
  lugar: "",
  participantes: "",
  tipo: "",
};

function CrearEvento() {
  const [form, setForm] = useState(FORM_INICIAL);
  const [mensaje, setMensaje] = useState({ texto: "", error: false });
  const [loading, setLoading] = useState(false);

  const setField = (field) => (value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleParticipantes = (e) =>
    setField("participantes")(e.target.value.replace(/\D/g, ""));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.tipo) {
      setMensaje({ texto: "Seleccioná un tipo de evento.", error: true });
      return;
    }

    setLoading(true);
    setMensaje({ texto: "", error: false });

    const resultado = await crearEvento({
      titulo: capitalizar(form.titulo),
      fecha: form.fecha?.toISOString().split("T")[0],
      horario: form.horario?.toTimeString().slice(0, 5),
      lugar: capitalizar(form.lugar),
      participantes: form.participantes,
      tipo: form.tipo,
    });

    setMensaje({ texto: resultado.mensaje, error: !resultado.ok });
    setLoading(false);

    if (resultado.ok) setForm(FORM_INICIAL);
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="titulo-crear-evento">
        <div className="back-button-container">
          <Link to="/activity" className="back-icon-button" aria-label="Volver a actividades">
            <ArrowLeft size={22} aria-hidden="true" />
          </Link>
        </div>

        <div className="auth-header">
          <BookPlus className="auth-icon" aria-hidden="true" />
          <h2 id="titulo-crear-evento">Crear Evento</h2>
          <p>Cargá un evento para mostrarlo luego en la aplicación.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="titulo">Título</label>
          <div className="auth-input">
            <input
              id="titulo"
              type="text"
              value={form.titulo}
              onChange={(e) => setField("titulo")(e.target.value)}
              placeholder="Ej: Club de lectura"
              required
            />
          </div>

          <label htmlFor="fecha">Fecha</label>
          <div className="auth-input">
            <DatePicker
              inputProps={{ id: "fecha" }}
              selected={form.fecha}
              onChange={setField("fecha")}
              dateFormat="dd/MM/yyyy"
              placeholderText="Seleccione una fecha"
              className="custom-datepicker"
              popperPlacement="bottom-end"
              showPopperArrow={false}
              todayButton="Hoy"
              minDate={new Date()}
              required
            />
          </div>

          <label htmlFor="horario">Horario</label>
          <div className="auth-input">
            <DatePicker
              inputProps={{ id: "horario" }}
              selected={form.horario}
              onChange={setField("horario")}
              showTimeSelect
              showTimeSelectOnly
              timeIntervals={15}
              timeCaption="Hora"
              dateFormat="HH:mm"
              placeholderText="Seleccione un horario"
              className="custom-datepicker"
              popperPlacement="bottom-end"
              showPopperArrow={false}
              required
            />
          </div>

          <label htmlFor="lugar">Lugar</label>
          <div className="auth-input">
            <input
              id="lugar"
              type="text"
              value={form.lugar}
              onChange={(e) => setField("lugar")(e.target.value)}
              placeholder="Ej: Biblioteca - Sala de Lectura"
              required
            />
          </div>

          <label htmlFor="participantes">Participantes</label>
          <div className="auth-input">
            <input
              id="participantes"
              type="number"
              min="1"
              value={form.participantes}
              onChange={handleParticipantes}
              placeholder="Ej: 25"
              required
            />
          </div>

          <fieldset className="tipo-fieldset">
            <legend>Tipo de evento</legend>
            <div className="custom-select" role="group">
              {TIPOS_EVENTO.map((tipoEvento) => (
                <button
                  key={tipoEvento}
                  type="button"
                  className={`custom-select-option ${form.tipo === tipoEvento ? "selected" : ""}`}
                  onClick={() => setField("tipo")(tipoEvento)}
                  aria-pressed={form.tipo === tipoEvento}
                >
                  {tipoEvento}
                </button>
              ))}
            </div>
          </fieldset>

          {mensaje.texto && (
            <p className={mensaje.error ? "auth-error" : "auth-success"} role="alert">
              {mensaje.texto}
            </p>
          )}

          <button className="auth-button" type="submit" disabled={loading}>
            {loading ? "Creando..." : "Crear evento"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default CrearEvento;