import { BookOpen, CalendarDays, Home as HomeIcon, CheckCircle } from "lucide-react";
import { obtenerLibros } from "../services/bookService";
import { obtenerEventos } from "../services/eventService";
import { useEffect, useState } from "react";

function Home({ mensajeSesion }) {
  const [totalLibros, setTotalLibros] = useState(0);
  const [totalEventos, setTotalEventos] = useState(0);

  useEffect(() => {
    setTotalLibros(obtenerLibros().length);
    setTotalEventos(obtenerEventos().length);
  }, []);

  return (
    <div className="home-page">
      <h1 className="sr-only">Página de inicio – Biblioteca Escolar</h1>

      {mensajeSesion && (
        <p className="auth-success" role="status" aria-live="polite">
          <CheckCircle size={16} aria-hidden="true" focusable="false" />
          {mensajeSesion}
        </p>
      )}

      <section className="intro-card" aria-labelledby="titulo-home">
        <h2 id="titulo-home">Bienvenidos a la Biblioteca Escolar</h2>
        <p>
          Un espacio diseñado especialmente para fomentar la lectura y el
          aprendizaje en nuestra comunidad educativa.
        </p>

        <ul className="summary-grid" role="list" aria-label="Resumen de la biblioteca">
         <li
           className="summary-card"
           aria-label={`${totalLibros} Libros, Colección actualizada`}
         >
           <BookOpen className="summary-icon" aria-hidden="true" />
           <p aria-hidden="true"><strong>{totalLibros} Libros</strong></p>
           <p aria-hidden="true">Colección actualizada</p>
         </li>

         <li
           className="summary-card"
           aria-label={`${totalEventos} Eventos, Actividades disponibles`}
         >
           <CalendarDays className="summary-icon" aria-hidden="true" />
           <p aria-hidden="true"><strong>{totalEventos} Eventos</strong></p>
           <p aria-hidden="true">Actividades disponibles</p>
         </li>

         <li
           className="summary-card"
           aria-label="Fácil Acceso, Ubicación central"
         >
           <HomeIcon className="summary-icon" aria-hidden="true" />
           <p aria-hidden="true"><strong>Fácil Acceso</strong></p>
           <p aria-hidden="true">Ubicación central</p>
         </li>
        </ul>
      </section>

      <section className="map-card" aria-labelledby="titulo-mapa">
        <h2 id="titulo-mapa">Mapa de la Escuela Anexa</h2>

        <div
          className="school-map"
          role="img"
          aria-label="Plano de la escuela: entrada al frente, patio central en el medio, aulas 1 a 4 a los costados, biblioteca en el primer piso junto al patio, y cafetería"
        >
          <div className="map-room" aria-hidden="true">Entrada</div>
          <div className="map-room map-patio" aria-hidden="true">Patio Central</div>
          <div className="map-room" aria-hidden="true">Aulas 3-4</div>
          <div className="map-room" aria-hidden="true">Aulas 1-2</div>
          <div className="map-room map-library" aria-hidden="true">
            <BookOpen aria-hidden="true" />
            <span>Biblioteca</span>
          </div>
          <div className="map-room" aria-hidden="true">Cafetería</div>
        </div>

        <p className="map-note">
          La biblioteca está ubicada en el primer piso, al lado del patio
          central.
        </p>
      </section>
    </div>
  );
}

export default Home;