export const obtenerLibros = () => {
  return JSON.parse(localStorage.getItem("libros")) || [];
};

export const crearLibro = (libro) => {
  const libros = obtenerLibros();

  const existeLibro = libros.find(
    (l) =>
      l.titulo.trim().toLowerCase() ===
        libro.titulo.trim().toLowerCase() &&
      l.autor.trim().toLowerCase() ===
        libro.autor.trim().toLowerCase()
  );

  if (existeLibro) {
    return {
      ok: false,
      mensaje: "Ya existe el libro"
    };
  }

  const nuevoLibro = {
    id: crypto.randomUUID(),
    titulo: libro.titulo,
    autor: libro.autor,
    categoria: libro.categoria,
    disponible: libro.disponible,
    imagen: libro.imagen,
  };

  libros.push(nuevoLibro);

  localStorage.setItem(
    "libros",
    JSON.stringify(libros)
  );

  return {
    ok: true,
    mensaje: "Libro creado correctamente",
    libro: nuevoLibro
  };
};
export const actualizarLibro = (libroEditado) => {
  const libros = obtenerLibros();

  const librosActualizados = libros.map((libro) =>
    libro.id === libroEditado.id ? libroEditado : libro
  );

  localStorage.setItem("libros", JSON.stringify(librosActualizados));

  return librosActualizados;
};
export const eliminarLibro = (id) => {
  const libros = obtenerLibros().filter(
    (libro) => libro.id !== id
  );

  localStorage.setItem(
    "libros",
    JSON.stringify(libros)
  );

  return libros;
};