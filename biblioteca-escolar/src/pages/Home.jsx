import { BookOpen, CalendarDays, House } from "lucide-react";

function Home() {
  return (
    <main className="home-page">
      <section className="intro-card" aria-labelledby="titulo-home">
        <h2 id="titulo-home">Bienvenidos a la Biblioteca Escolar</h2>

        <p>
          Un espacio diseñado especialmente para fomentar la lectura y el aprendizaje
          en nuestra comunidad educativa.
        </p>

        <div className="summary-grid">
          <article className="summary-card">
            <BookOpen className="summary-icon" />
            <h3>500+ Libros</h3>
            <p>Colección actualizada</p>
          </article>

          <article className="summary-card">
            <CalendarDays className="summary-icon" />
            <h3>20+ Eventos</h3>
            <p>Actividades mensuales</p>
          </article>

          <article className="summary-card">
            <House className="summary-icon" />
            <h3>Fácil Acceso</h3>
            <p>Ubicación central</p>
          </article>
        </div>
      </section>

      <section className="map-card" aria-labelledby="titulo-mapa">
        <h2 id="titulo-mapa">Mapa de la Escuela Anexa</h2>

        <div className="school-map" aria-label="Plano esquemático de la escuela">
          <div className="map-room">Entrada</div>
          <div className="map-room map-patio">Patio Central</div>
          <div className="map-room">Aulas 3-4</div>

          <div className="map-room">Aulas 1-2</div>
          <div className="map-room map-library">
            <BookOpen />
            <span>Biblioteca</span>
          </div>
          <div className="map-room">Cafetería</div>
        </div>

        <p className="map-note">
          La biblioteca está ubicada en el primer piso, al lado del patio central.
        </p>
      </section>
    </main>
  );
}

export default Home;