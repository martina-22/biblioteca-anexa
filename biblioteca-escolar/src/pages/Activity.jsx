import {
  CalendarDays,
  Clock,
  MapPin,
  Users
} from "lucide-react";

const actividades = [
  {
    titulo: "Hora del Cuento",
    fecha: "lunes, 4 de mayo de 2026",
    hora: "10:00 hrs",
    lugar: "Biblioteca - Sala de Lectura",
    participantes: "25 participantes",
    tipo: "Lectura"
  },
  {
    titulo: "Taller de Escritura Creativa",
    fecha: "miércoles, 6 de mayo de 2026",
    hora: "14:00 hrs",
    lugar: "Biblioteca - Sala de Talleres",
    participantes: "15 participantes",
    tipo: "Taller"
  },
  {
    titulo: "Club de Lectura Infantil",
    fecha: "jueves, 7 de mayo de 2026",
    hora: "11:00 hrs",
    lugar: "Biblioteca - Sala de Lectura",
    participantes: "20 participantes",
    tipo: "Lectura"
  },
  {
    titulo: "Feria del Libro",
    fecha: "lunes, 11 de mayo de 2026",
    hora: "09:00 hrs",
    lugar: "Patio Central",
    participantes: "100 participantes",
    tipo: "Evento"
  },
  {
    titulo: "Cuentacuentos Especial",
    fecha: "miércoles, 13 de mayo de 2026",
    hora: "10:30 hrs",
    lugar: "Biblioteca - Auditorio",
    participantes: "30 participantes",
    tipo: "Lectura"
  },
  {
    titulo: "Taller de Ilustración",
    fecha: "jueves, 14 de mayo de 2026",
    hora: "15:00 hrs",
    lugar: "Biblioteca - Sala de Talleres",
    participantes: "12 participantes",
    tipo: "Taller"
  }
];

function Activity() {
  return (
    <main className="activity-page">
      <section className="activity-card" aria-labelledby="titulo-actividades">
        <h2 id="titulo-actividades" className="section-title">
          <CalendarDays className="section-icon" />
          Actividades y Eventos
        </h2>

        <div className="activity-grid">
          {actividades.map((actividad) => (
            <article className="event-card" key={actividad.titulo}>
              <div className="event-header">
                <h3>{actividad.titulo}</h3>
                <span className={`event-tag tag-${actividad.tipo.toLowerCase()}`}>
                  {actividad.tipo}
                </span>
              </div>

              <p>
                <CalendarDays className="event-icon" />
                {actividad.fecha}
              </p>

              <p>
                <Clock className="event-icon" />
                {actividad.hora}
              </p>

              <p>
                <MapPin className="event-icon" />
                {actividad.lugar}
              </p>

              <p>
                <Users className="event-icon" />
                {actividad.participantes}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Activity;