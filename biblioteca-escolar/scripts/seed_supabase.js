import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://uuocosyoagmyvqtokirp.supabase.co";
const supabaseAnonKey = "sb_publishable_o73pk1tcsUluP9MzsM3-mg_WJhEx6rl";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const crearPortadaSVG = (titulo, colorFondo) => {
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="280" viewBox="0 0 200 280">
    <rect width="200" height="280" fill="${encodeURIComponent(colorFondo)}" rx="8" />
    <rect x="10" y="10" width="180" height="260" fill="none" stroke="white" stroke-width="2" opacity="0.3" rx="6" />
    <circle cx="100" cy="90" r="40" fill="white" opacity="0.15" />
    <text x="100" y="160" fill="white" font-family="system-ui, sans-serif" font-weight="bold" font-size="16" text-anchor="middle">${encodeURIComponent(titulo)}</text>
    <text x="100" y="240" fill="white" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle" opacity="0.8">Biblioteca Escolar</text>
  </svg>`;
};

const CATEGORIAS = [
  { id: 1, name: "Ficción" },
  { id: 2, name: "Aventura" },
  { id: 3, name: "Fantasía" },
  { id: 4, name: "Infantil" },
  { id: 5, name: "Educativo" },
  { id: 6, name: "Ciencia" },
  { id: 7, name: "Historia" },
  { id: 8, name: "Poesía" }
];

const CICLOS = [
  { id: 1, name: "Primer Ciclo" },
  { id: 2, name: "Segundo Ciclo" },
  { id: 3, name: "Docentes" }
];

const UBICACIONES = [
  { id: 1, name: "Entrada" },
  { id: 2, name: "Patio Central" },
  { id: 3, name: "Aulas 1-2" },
  { id: 4, name: "Aulas 3-4" },
  { id: 5, name: "Biblioteca" },
  { id: 6, name: "Cafetería" }
];

const TIPOS_ACTIVIDAD = [
  { id: 1, name: "Lectura" },
  { id: 2, name: "Taller" },
  { id: 3, name: "Evento" }
];

const LIBROS_DEMO = [
  {
    title: "El Principito",
    author: "Antoine de Saint-Exupéry",
    category_id: 3, // Fantasía
    school_cycle_id: 2, // Segundo Ciclo
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("El Principito", "#3b82f6"),
    digital_content: "Había una vez un principito que habitaba un planeta apenas más grande que él y que tenía necesidad de un amigo... Vivía en el asteroide B-612. Él cuidaba de tres volcanes y una hermosa rosa roja. Un día, decidió explorar el universo y llegó a la Tierra, donde se encontró con un aviador perdido en el desierto y un zorro sabio que le enseñó que lo esencial es invisible a los ojos. 'Sólo se ve bien con el corazón', le dijo el zorro a su nuevo amigo."
  },
  {
    title: "Caperucita Roja",
    author: "Hermanos Grimm",
    category_id: 4, // Infantil
    school_cycle_id: 1, // Primer Ciclo
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("Caperucita Roja", "#ef4444"),
    digital_content: "Érase una vez una dulce niña que vivía en un bosque y siempre usaba una caperuza roja que le había regalado su abuela. Un día, su madre le pidió que llevara una canasta con pastel de manzana a su abuela enferma. Por el camino se encontró al lobo feroz, quien la engañó para correr una carrera y llegar antes a la casa de la abuela. Caperucita aprendió a no confiar en extraños en el bosque."
  },
  {
    title: "El Gato con Botas",
    author: "Charles Perrault",
    category_id: 4, // Infantil
    school_cycle_id: 1, // Primer Ciclo
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("El Gato con Botas", "#f59e0b"),
    digital_content: "Un molinero dejó como única herencia a sus tres hijos su molino, su asno y su gato. El hijo menor se lamentaba de su suerte, pero el gato, escuchándolo, le pidió un par de botas y una bolsa para demostrarle que su herencia era valiosa. Gracias a su ingenio y astucia, el Gato con Botas logró convertir a su humilde amo en el Marqués de Carabás y conseguir la mano de la hija del rey."
  },
  {
    title: "Cuentos de la Selva",
    author: "Horacio Quiroga",
    category_id: 2, // Aventura
    school_cycle_id: 2, // Segundo Ciclo
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("Cuentos Selva", "#06b6d4"),
    digital_content: "En la selva viven muchos animales que pasan por increíbles aventuras. En 'La guerra de los yacarés', los yacarés defienden su río contra los barcos de los hombres con la ayuda del surubí. En 'Las medias de los flamencos', las aves quieren bailar en la fiesta de las víboras usando hermosas medias coloradas, blancas y negras, descubriendo una lección inolvidable sobre la vanidad."
  },
  {
    title: "Mi planta de naranja lima",
    author: "José Mauro de Vasconcelos",
    category_id: 1, // Ficción
    school_cycle_id: 2, // Segundo Ciclo
    is_digital: false,
    shelf_available: true,
    image_url: crearPortadaSVG("Naranja Lima", "#10b981"),
    digital_content: ""
  },
  {
    title: "La Odisea para Niños",
    author: "Homero (Adaptación)",
    category_id: 7, // Historia
    school_cycle_id: 3, // Docentes
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("La Odisea", "#8b5cf6"),
    digital_content: "La Odisea narra las aventuras de Ulises, rey de Ítaca, en su viaje de regreso a casa después de la guerra de Troya. Durante diez años, Ulises y sus compañeros navegan por mares desconocidos, enfrentando a monstruos gigantescos como el cíclope Polifemo, las sirenas de cantos hechizadores y la maga Circe, demostrando siempre su astucia e inteligencia."
  },
  {
    title: "Dailan Kifki",
    author: "María Elena Walsh",
    category_id: 4, // Infantil
    school_cycle_id: 1, // Primer Ciclo
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("Dailan Kifki", "#ec4899"),
    digital_content: "Un buen día, tocaron el timbre de mi casa y al abrir me encontré con un elefante enorme atado a una carta que decía: 'Me llamo Dailan Kifki y le ruego que me cuide'. Desde ese momento comenzaron las aventuras más disparatadas: alimentar a un elefante con sopas gigantes, pasearlo por el jardín y subirlo a la copa de una planta de porotos mágica."
  },
  {
    title: "El Mago de Oz",
    author: "L. Frank Baum",
    category_id: 3, // Fantasía
    school_cycle_id: 2, // Segundo Ciclo
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("El Mago de Oz", "#14b8a6"),
    digital_content: "Dorothy y su perrito Totó son transportados por un ciclón desde Kansas hasta el mágico país de Oz. Para regresar a su hogar, Dorothy debe seguir el camino de baldosas amarillas hacia la Ciudad Esmeralda. En su travesía se hace amiga del Espantapájaros que busca un cerebro, del Hombre de Hojalata que busca un corazón y del León Cobarde que busca valor."
  },
  {
    title: "Viaje al Centro de la Tierra",
    author: "Julio Verne",
    category_id: 6, // Ciencia
    school_cycle_id: 2, // Segundo Ciclo
    is_digital: false,
    shelf_available: false, // En préstamo
    image_url: crearPortadaSVG("Centro Tierra", "#f97316"),
    digital_content: ""
  },
  {
    title: "Poemas con Sol y Luna",
    author: "Laura Devetach",
    category_id: 8, // Poesía
    school_cycle_id: 1, // Primer Ciclo
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("Sol y Luna", "#eab308"),
    digital_content: "Versos que cantan a las mañanas brillantes, a las estrellas titilantes y a los grillos en el pasto. Canciones de cuna y rimas alegres para jugar con las palabras y descubrir la música escondida en los libros."
  },
  {
    title: "Guía de Experimentos Escolares",
    author: "Equipo Pedagógico Anexo",
    category_id: 5, // Educativo
    school_cycle_id: 3, // Docentes
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("Experimentos", "#6366f1"),
    digital_content: "Manual de ciencias prácticas para docentes de primaria: experimentos de física óptica, germinación botánica y circuitos eléctricos simples para armar en el aula con materiales reciclables."
  },
  {
    title: "Socorro: 12 Cuentos para Caerse de Miedo",
    author: "Elsa Bornemann",
    category_id: 1, // Ficción
    school_cycle_id: 2, // Segundo Ciclo
    is_digital: true,
    shelf_available: true,
    image_url: crearPortadaSVG("Socorro!", "#475569"),
    digital_content: "Doce historias escalofriantes y llenas de suspenso que desafían el coraje de cualquier lector. Muñecas que cobran vida al anochecer, cuadros que miran fijo y casas abandonadas que guardan secretos increíbles."
  }
];

const fechaHoy = new Date();
const sumarDias = (d) => {
  const f = new Date(fechaHoy);
  f.setDate(f.getDate() + d);
  return f.toISOString().split("T")[0];
};

const ACTIVIDADES_DEMO = [
  {
    title: "Taller de Cuentos Susurrados y Poesía",
    description: "Taller interactivo de expresión oral y confección de susurradores poéticos de cartón reciclado.",
    location_id: 3, // Aulas 1-2
    participants: 18,
    activity_type_id: 2, // Taller
    activity_date: sumarDias(0), // Hoy
    activity_time: "10:30"
  },
  {
    title: "Gran Maratón de Cuentos Digitales",
    description: "Sesión de lectura en pantalla gigante con audiolibros e ilustraciones dinámicas para toda la primaria.",
    location_id: 5, // Biblioteca
    participants: 35,
    activity_type_id: 3, // Evento
    activity_date: sumarDias(0), // Hoy
    activity_time: "15:00"
  },
  {
    title: "Ronda de Lectura bajo los Árboles",
    description: "Lectura abierta de leyendas argentinas, fábulas y mitos al aire libre en el patio escolar.",
    location_id: 2, // Patio Central
    participants: 25,
    activity_type_id: 1, // Lectura
    activity_date: sumarDias(1), // Mañana
    activity_time: "11:00"
  },
  {
    title: "Café Literario y Merienda Comunitaria",
    description: "Espacio quincenal para debatir sobre novelas de aventuras y compartir una rica merienda escolar.",
    location_id: 6, // Cafetería
    participants: 20,
    activity_type_id: 2, // Taller
    activity_date: sumarDias(2),
    activity_time: "16:30"
  },
  {
    title: "Feria de Libros y Cajas Viajeras",
    description: "Presentación y entrega de las nuevas Cajas Viajeras con libros sorpresa para las aulas de 3º y 4º grado.",
    location_id: 4, // Aulas 3-4
    participants: 30,
    activity_type_id: 3, // Evento
    activity_date: sumarDias(3),
    activity_time: "14:15"
  },
  {
    title: "Bienvenida y Visita Guiada con Donato",
    description: "Recorrido de iniciación por el edificio escolar conociendo la historia de la biblioteca y el uso del catálogo.",
    location_id: 1, // Entrada
    participants: 22,
    activity_type_id: 1, // Lectura
    activity_date: sumarDias(4),
    activity_time: "09:30"
  },
  {
    title: "Club de Pequeños Investigadores",
    description: "Búsqueda del tesoro en enciclopedias y libros de ciencia para resolver acertijos del mundo animal.",
    location_id: 5, // Biblioteca
    participants: 15,
    activity_type_id: 2, // Taller
    activity_date: sumarDias(5),
    activity_time: "11:30"
  }
];

async function seed() {
  console.log("Iniciando carga de datos demo en Supabase...");

  // 1. Asegurar tablas maestras
  console.log("1. Insertando / verificando categorías de libros...");
  await supabase.from("book_categories").upsert(CATEGORIAS);

  console.log("2. Insertando / verificando ciclos escolares...");
  await supabase.from("school_cycles").upsert(CICLOS);

  console.log("3. Insertando / verificando ubicaciones escolares...");
  await supabase.from("locations").upsert(UBICACIONES);

  console.log("4. Insertando / verificando tipos de actividad...");
  await supabase.from("activity_types").upsert(TIPOS_ACTIVIDAD);

  // 2. Limpiar e insertar libros demo
  console.log("5. Insertando libros demo...");
  const { data: librosExistentes } = await supabase.from("books").select("id, title");
  
  for (const libro of LIBROS_DEMO) {
    const yaExiste = librosExistentes?.some(b => b.title.toLowerCase() === libro.title.toLowerCase());
    if (!yaExiste) {
      const { error } = await supabase.from("books").insert(libro);
      if (error) {
        console.warn(`Error al insertar libro '${libro.title}':`, error.message);
      } else {
        console.log(`  ✓ Libro agregado: ${libro.title}`);
      }
    } else {
      console.log(`  - Libro ya existente: ${libro.title}`);
    }
  }

  // 3. Limpiar e insertar actividades demo
  console.log("6. Insertando actividades demo...");
  const { data: actividadesExistentes } = await supabase.from("activities").select("id, title");
  
  for (const act of ACTIVIDADES_DEMO) {
    const yaExiste = actividadesExistentes?.some(a => a.title.toLowerCase() === act.title.toLowerCase());
    if (!yaExiste) {
      const { error } = await supabase.from("activities").insert(act);
      if (error) {
        console.warn(`Error al insertar actividad '${act.title}':`, error.message);
      } else {
        console.log(`  ✓ Actividad agregada: ${act.title}`);
      }
    } else {
      console.log(`  - Actividad ya existente: ${act.title}`);
    }
  }

  console.log("\n¡Carga de datos demo en Supabase finalizada con éxito!");
}

seed().catch(err => {
  console.error("Error en el proceso de seed:", err);
});
