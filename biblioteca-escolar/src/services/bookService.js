import { supabase } from "./supabase.js";

const crearPortadaSVG = (titulo, colorFondo) => {
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="280" viewBox="0 0 200 280">
    <rect width="200" height="280" fill="${encodeURIComponent(colorFondo)}" rx="8" />
    <rect x="10" y="10" width="180" height="260" fill="none" stroke="white" stroke-width="2" opacity="0.3" rx="6" />
    <circle cx="100" cy="90" r="40" fill="white" opacity="0.15" />
    <text x="100" y="160" fill="white" font-family="system-ui, sans-serif" font-weight="bold" font-size="16" text-anchor="middle">${encodeURIComponent(titulo)}</text>
    <text x="100" y="240" fill="white" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle" opacity="0.8">Biblioteca Escolar</text>
  </svg>`;
};

const PORTADAS = {
  principito: "#3b82f6",
  caperucita: "#ef4444",
  botas: "#f59e0b",
  planta: "#10b981",
  selva: "#06b6d4",
  odisea: "#8b5cf6"
};

const LIBROS_SEMILLA = [
  {
    id: "semilla-principito",
    titulo: "El Principito",
    autor: "Antoine de Saint-Exupéry",
    categoria: "Fantasía",
    imagen: crearPortadaSVG("El Principito", PORTADAS.principito),
    esDigital: true,
    disponible: true,
    ciclo: "Segundo Ciclo",
    contenidoDigital: "Había una vez un principito que habitaba un planeta apenas más grande que él y que tenía necesidad de un amigo... Vivía en el asteroide B-612. Él cuidaba de tres volcanes y una hermosa rosa roja. Un día, decidió explorar el universo y llegó a la Tierra, donde se encontró con un aviador perdido en el desierto y un zorro sabio que le enseñó que lo esencial es invisible a los ojos. 'Sólo se ve bien con el corazón', le dijo el zorro a su nuevo amigo.",
    audioUrl: ""
  },
  {
    id: "semilla-caperucita",
    titulo: "Caperucita Roja",
    autor: "Hermanos Grimm",
    categoria: "Infantil",
    imagen: crearPortadaSVG("Caperucita Roja", PORTADAS.caperucita),
    esDigital: true,
    disponible: true,
    ciclo: "Primer Ciclo",
    contenidoDigital: "Érase una vez una dulce niña que vivía en un bosque y siempre usaba una caperuza roja que le había regalado su abuela. Un día, su madre le pidió que llevara una canasta con pastel de manzana a su abuela enferma. Por el camino se encontró al lobo feroz, quien la engañó para correr una carrera y llegar antes a la casa de la abuela. Caperucita aprendió a no confiar en extraños en el bosque.",
    audioUrl: ""
  },
  {
    id: "semilla-botas",
    titulo: "El Gato con Botas",
    autor: "Charles Perrault",
    categoria: "Infantil",
    imagen: crearPortadaSVG("El Gato con Botas", PORTADAS.botas),
    esDigital: true,
    disponible: true,
    ciclo: "Primer Ciclo",
    contenidoDigital: "Un molinero dejó como única herencia a sus tres hijos su molino, su asno y su gato. El hijo menor se lamentaba de su suerte, pero el gato, escuchándolo, le pidió un par de botas y una bolsa para demostrarle que su herencia era valiosa. Gracias a su ingenio y astucia, el Gato con Botas logró convertir a su humilde amo en el Marqués de Carabás y conseguir la mano de la hija del rey.",
    audioUrl: ""
  },
  {
    id: "semilla-planta",
    titulo: "Mi planta de naranja lima",
    autor: "José Mauro de Vasconcelos",
    categoria: "Ficción",
    imagen: crearPortadaSVG("Naranja Lima", PORTADAS.planta),
    esDigital: false,
    disponible: true,
    ciclo: "Segundo Ciclo",
    contenidoDigital: "",
    audioUrl: ""
  },
  {
    id: "semilla-selva",
    titulo: "Cuentos de la Selva",
    autor: "Horacio Quiroga",
    categoria: "Aventura",
    imagen: crearPortadaSVG("Cuentos Selva", PORTADAS.selva),
    esDigital: true,
    disponible: true,
    ciclo: "Segundo Ciclo",
    contenidoDigital: "En la selva viven muchos animales que pasan por increíbles aventuras. En 'La guerra de los yacarés', los yacarés defienden su río contra los barcos de los hombres con la ayuda del surubí. En 'Las medias de los flamencos', las aves quieren bailar en la fiesta de las víboras usando hermosas medias coloradas, blancas y negras, descubriendo una lección inolvidable sobre la vanidad.",
    audioUrl: ""
  },
  {
    id: "semilla-odisea",
    titulo: "La Odisea para Niños",
    autor: "Homero (Adaptación)",
    categoria: "Historia",
    imagen: crearPortadaSVG("La Odisea", PORTADAS.odisea),
    esDigital: true,
    disponible: true,
    ciclo: "Docentes",
    contenidoDigital: "La Odisea narra las aventuras de Ulises, rey de Ítaca, en su viaje de regreso a casa después de la guerra de Troya. Durante diez años, Ulises y sus compañeros navegan por mares desconocidos, enfrentando a monstruos gigantescos como el cíclope Polifemo, las sirenas de cantos hechizadores y la maga Circe, demostrando siempre su astucia e inteligencia.",
    audioUrl: ""
  }
];

const LOCAL_STORAGE_KEY_LIBROS = "biblioteca_libros";

const obtenerLibrosLocales = () => {
  if (typeof localStorage === "undefined") return LIBROS_SEMILLA;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_LIBROS);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY_LIBROS, JSON.stringify(LIBROS_SEMILLA));
      return LIBROS_SEMILLA;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : LIBROS_SEMILLA;
  } catch {
    return LIBROS_SEMILLA;
  }
};

const guardarLibrosLocales = (libros) => {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_LIBROS, JSON.stringify(libros));
  } catch (err) {
    console.error("Error al guardar libros en localStorage:", err);
  }
};

let cacheCategorias = null;
let cacheCiclos = null;

// Helper para verificar y poblar tablas de búsqueda (lookups) con caché en memoria
async function asegurarTablasAuxiliares() {
  if (cacheCategorias && cacheCiclos) {
    return {
      categorias: cacheCategorias,
      ciclos: cacheCiclos
    };
  }

  // 1. Categorías de libros
  let { data: categorias } = await supabase.from("book_categories").select("*");
  if (!categorias || categorias.length === 0) {
    const defaultCats = [
      { id: 1, name: "Ficción" },
      { id: 2, name: "Aventura" },
      { id: 3, name: "Fantasía" },
      { id: 4, name: "Infantil" },
      { id: 5, name: "Educativo" },
      { id: 6, name: "Ciencia" },
      { id: 7, name: "Historia" }
    ];
    try {
      const { data: insertados } = await supabase.from("book_categories").insert(defaultCats).select();
      if (insertados) categorias = insertados;
    } catch {
      categorias = defaultCats;
    }
    if (!categorias) categorias = defaultCats;
  }

  // 2. Ciclos escolares
  let { data: ciclos } = await supabase.from("school_cycles").select("*");
  if (!ciclos || ciclos.length === 0) {
    const defaultCiclos = [
      { id: 1, name: "Primer Ciclo" },
      { id: 2, name: "Segundo Ciclo" },
      { id: 3, name: "Docentes" }
    ];
    try {
      const { data: insertados } = await supabase.from("school_cycles").insert(defaultCiclos).select();
      if (insertados) ciclos = insertados;
    } catch {
      ciclos = defaultCiclos;
    }
    if (!ciclos) ciclos = defaultCiclos;
  }

  cacheCategorias = categorias || [];
  cacheCiclos = ciclos || [];

  return {
    categorias: cacheCategorias,
    ciclos: cacheCiclos
  };
}

// Convertir un registro de la BD al formato plano usado en el frontend
function mapearLibroFronend(b, categorias, ciclos) {
  const cat = categorias.find(c => c.id === b.category_id);
  const cyc = ciclos.find(c => c.id === b.school_cycle_id);
  
  return {
    id: String(b.id),
    titulo: b.title,
    autor: b.author,
    categoria: cat ? cat.name : (b.category || "Otros"),
    disponible: b.shelf_available !== undefined && b.shelf_available !== null ? b.shelf_available : true,
    imagen: b.image_url || crearPortadaSVG(b.title, "#6b7280"),
    esDigital: !!b.is_digital,
    ciclo: cyc ? cyc.name : (b.school_cycle || "Primer Ciclo"),
    contenidoDigital: b.digital_content || "",
    audioUrl: ""
  };
}

export const obtenerLibros = async () => {
  try {
    const { categorias, ciclos } = await asegurarTablasAuxiliares();
    
    let { data: libros, error } = await supabase.from("books").select("*");
    
    if (error || !libros || libros.length === 0) {
      return obtenerLibrosLocales();
    }

    const mapeados = libros.map(b => mapearLibroFronend(b, categorias, ciclos));
    guardarLibrosLocales(mapeados);
    return mapeados;
  } catch (err) {
    console.warn("Modo local activo para libros (BD inaccesible):", err?.message || err);
    return obtenerLibrosLocales();
  }
};

export const crearLibro = async (libro) => {
  const librosActuales = obtenerLibrosLocales();
  const nuevoLibroLocal = {
    id: `local-${Date.now()}`,
    titulo: libro.titulo,
    autor: libro.autor,
    categoria: libro.categoria || "Fantasía",
    ciclo: libro.ciclo || "Primer Ciclo",
    esDigital: Boolean(libro.esDigital),
    disponible: libro.disponible !== undefined ? Boolean(libro.disponible) : true,
    imagen: libro.imagen || crearPortadaSVG(libro.titulo, "#3b82f6"),
    contenidoDigital: libro.contenidoDigital || "",
    audioUrl: ""
  };

  try {
    const { categorias, ciclos } = await asegurarTablasAuxiliares();
    
    let cat = categorias.find(c => c.name.toLowerCase() === libro.categoria.toLowerCase());
    let cyc = ciclos.find(c => c.name.toLowerCase() === (libro.ciclo || "Primer Ciclo").toLowerCase());

    const nuevoLibroDb = {
      title: libro.titulo,
      author: libro.autor,
      digital_content: libro.contenidoDigital || "",
      image_url: libro.imagen || crearPortadaSVG(libro.titulo, "#6b7280"),
      is_digital: !!libro.esDigital,
      category_id: cat ? cat.id : null,
      school_cycle_id: cyc ? cyc.id : null,
      shelf_available: libro.disponible !== undefined ? !!libro.disponible : true
    };

    const { data, error } = await supabase.from("books").insert(nuevoLibroDb).select().single();

    if (!error && data) {
      const libroCreado = mapearLibroFronend(data, categorias, ciclos);
      const listaActualizada = [libroCreado, ...librosActuales];
      guardarLibrosLocales(listaActualizada);
      return {
        ok: true,
        mensaje: "Libro creado correctamente",
        libro: libroCreado
      };
    }
  } catch (err) {
    console.warn("Guardando libro localmente debido a error en BD:", err?.message || err);
  }

  // Respaldo local
  const listaActualizada = [nuevoLibroLocal, ...librosActuales];
  guardarLibrosLocales(listaActualizada);
  return {
    ok: true,
    mensaje: "Libro creado correctamente (guardado local)",
    libro: nuevoLibroLocal
  };
};

export const actualizarLibro = async (libroEditado) => {
  try {
    const { categorias, ciclos } = await asegurarTablasAuxiliares();
    let cat = categorias.find(c => c.name.toLowerCase() === (libroEditado.categoria || "").toLowerCase());
    let cyc = ciclos.find(c => c.name.toLowerCase() === (libroEditado.ciclo || "").toLowerCase());

    const libroActualizadoDb = {
      title: libroEditado.titulo,
      author: libroEditado.autor,
      digital_content: libroEditado.contenidoDigital || "",
      image_url: libroEditado.imagen,
      is_digital: !!libroEditado.esDigital,
      category_id: cat ? cat.id : null,
      school_cycle_id: cyc ? cyc.id : null,
      shelf_available: libroEditado.disponible !== undefined ? !!libroEditado.disponible : true
    };

    const idNum = Number(libroEditado.id);
    if (!isNaN(idNum) && idNum > 0) {
      const { error } = await supabase.from("books").update(libroActualizadoDb).eq("id", idNum);
      if (error) console.error("Error al actualizar en Supabase:", error);
    }
  } catch (err) {
    console.warn("Actualizado en modo local:", err?.message || err);
  }

  const librosActuales = obtenerLibrosLocales();
  const actualizados = librosActuales.map(l => String(l.id) === String(libroEditado.id) ? { ...l, ...libroEditado } : l);
  guardarLibrosLocales(actualizados);

  return await obtenerLibros();
};

export const eliminarLibro = async (id) => {
  try {
    const idNum = Number(id);
    if (!isNaN(idNum) && idNum > 0) {
      const { error } = await supabase.from("books").delete().eq("id", idNum);
      if (error) console.error("Error al eliminar en Supabase:", error);
    }
  } catch (err) {
    console.warn("Eliminado en modo local:", err?.message || err);
  }

  const librosActuales = obtenerLibrosLocales();
  const filtrados = librosActuales.filter(l => String(l.id) !== String(id));
  guardarLibrosLocales(filtrados);

  return await obtenerLibros();
};