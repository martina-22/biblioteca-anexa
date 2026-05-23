import { useState } from "react";
import { BookOpen, Search } from "lucide-react";

const libros = [
  {
    titulo: "El Principito",
    autor: "Antoine de Saint-Exupéry",
    categoria: "Ficción",
    imagen: "/images/elPrincipito.jpg",
    disponible: true
  },
  {
    titulo: "Cuentos de la Selva",
    autor: "Horacio Quiroga",
    categoria: "Aventura",
    imagen: "/images/cuentosDeLaSelva.jpg",
    disponible: true
  },
  {
    titulo: "Matilda",
    autor: "Roald Dahl",
    categoria: "Ficción",
    imagen: "/images/Matilda.jpg",
    disponible: false
  },
  {
    titulo: "Harry Potter",
    autor: "J.K. Rowling",
    categoria: "Fantasía",
    imagen: "/images/HarryPotter.png",
    disponible: true
  },
  {
    titulo: "Charlie y la Fábrica de Chocolate",
    autor: "Roald Dahl",
    categoria: "Aventura",
    imagen: "/images/CharlieyLaFabricaDeChocolate.jpg",
    disponible: true
  },
  {
    titulo: "Las Crónicas de Narnia",
    autor: "C.S. Lewis",
    categoria: "Fantasía",
    imagen: "/images/Narnia.jpg",
    disponible: true
  }
];

function Catalogo() {
  const [busqueda, setBusqueda] = useState("");

  const librosFiltrados = libros.filter((libro) => {
    const texto = `${libro.titulo} ${libro.autor} ${libro.categoria}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase());
  });

  return (
    <main className="catalog-page">
      <section className="catalog-card" aria-labelledby="titulo-catalogo">
        <h2 id="titulo-catalogo" className="section-title">
          <BookOpen className="section-icon" />
          Catálogo Digital
        </h2>

        <label className="search-box">
          <Search className="search-icon" />
          <span className="sr-only">Buscar libro</span>
          <input
            type="search"
            placeholder="Buscar por título, autor o categoría..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </label>

        <div className="book-grid">
          {librosFiltrados.map((libro) => (
            <article className="book-card" key={libro.titulo}>
              <div className="book-image-wrapper">
                {libro.imagen ? (
                  <img src={libro.imagen} alt={`Portada de ${libro.titulo}`} />
                ) : (
                  <div className="not-available">No Disponible</div>
                )}

                <span
                  className={`status-dot ${
                    libro.disponible ? "available" : "unavailable"
                  }`}
                  aria-label={libro.disponible ? "Disponible" : "No disponible"}
                />
              </div>

              <h3>{libro.titulo}</h3>
              <p>{libro.autor}</p>
              <span className="book-tag">{libro.categoria}</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Catalogo;