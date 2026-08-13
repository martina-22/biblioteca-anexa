import {
  BookOpen, CalendarDays, Home as HomeIcon, CheckCircle, Info, X,
  ExternalLink, Gamepad2, ArrowRight, Award, Clock, Sparkles, MapPin,
  Compass, DoorOpen, Trees, Coffee, Library, Layers, HelpCircle, VolumeX, ShieldCheck
} from "lucide-react";
import { obtenerLibros } from "../services/bookService";
import { obtenerEventos } from "../services/eventService";
import {
  formatearFechaAccesible,
  formatearHoraAccesible,
  formatearFechaVisual
} from "../services/accessibilityService";
import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import Modal from "../components/Modal";

const DETALLE_AULAS = {
  "Entrada": {
    titulo: "Entrada Principal y Hall de Acceso",
    piso: "Planta Baja",
    icono: DoorOpen,
    colorTema: "blue",
    descripcion: "El portal de entrada a nuestra escuela, un espacio que simboliza el comienzo del aprendizaje y la cálida bienvenida a toda nuestra comunidad educativa.",
    interaccion: "Espacio de la biblioteca destinado a compartir novedades literarias y recomendaciones semanales, acompañado de un buzón de devoluciones disponible las 24 horas.",
    material: "semilla-principito"
  },
  "Patio Central": {
    titulo: "Patio Central y Jardín de Lectura",
    piso: "Planta Baja",
    icono: Trees,
    colorTema: "green",
    descripcion: "Espacio abierto y arbolado de la escuela, pensado para el juego, el encuentro y la recreación en un entorno agradable y saludable.",
    interaccion: "Espacio de lectura al aire libre, ubicado bajo la arboleda, donde durante los recreos se puede disfrutar de los libros y acceder a un buzón móvil para el préstamo rápido de historietas.",
    material: "semilla-selva"
  },
  "Aulas 1-2": {
    titulo: "Aulas de 1º y 2º Grado (Primer Ciclo)",
    piso: "Planta Baja",
    icono: Sparkles,
    colorTema: "amber",
    descripcion: "Aulas destinadas a los estudiantes más pequeños, donde comienzan su recorrido por la lectoescritura y desarrollan la imaginación, la creatividad y el aprendizaje.",
    interaccion: "Cajas Viajeras: una propuesta de la biblioteca que acerca mensualmente al aula un cofre con cuentos ilustrados de gran formato y títeres, promoviendo la lectura, la imaginación y el aprendizaje.",
    material: "semilla-caperucita"
  },
  "Aulas 3-4": {
    titulo: "Aulas de 3º y 4º Grado (Segundo Ciclo)",
    piso: "Planta Baja",
    icono: Compass,
    colorTema: "indigo",
    descripcion: "Aulas de nivel intermedio orientadas al desarrollo de la comprensión lectora, el intercambio de ideas mediante debates grupales y la realización de proyectos escolares.",
    interaccion: "Lectura de investigación: una propuesta de la biblioteca que ofrece préstamos grupales de enciclopedias y novelas cortas, coordinados con los docentes para acompañar las actividades y proyectos desarrollados en el aula.",
    material: "semilla-botas"
  },
  "Biblioteca": {
    titulo: "Biblioteca Central",
    piso: "Planta Alta",
    icono: Library,
    colorTema: "purple",
    descripcion: "El corazón cultural, tecnológico e intelectual de la Escuela Anexa: un espacio de encuentro con el conocimiento, pensado para la lectura, el estudio y la investigación en un ambiente tranquilo y acogedor.",
    interaccion: "Servicios de la biblioteca que incluyen préstamo de libros impresos a domicilio, terminales para la lectura de libros digitales, un rincón de audiolibros con auriculares y acceso al catálogo en línea.",
    material: "semilla-acodisea"
  },
  "Cafetería": {
    titulo: "Cafetería y Comedor Escolar",
    piso: "Planta Baja",
    icono: Coffee,
    colorTema: "rose",
    descripcion: "Espacio de encuentro y convivencia destinado a compartir desayunos y meriendas nutritivas, promoviendo momentos de intercambio y conversación entre estudiantes, docentes y familias.",
    interaccion: "Café Literario: encuentros quincenales los viernes por la tarde para charlar sobre libros favoritos mientras se comparte una merienda.",
    material: "semilla-principito"
  }
};

const PISTAS_JUEGO = [
  {
    pregunta: "El zorro de 'El Principito' quiere consultar terminales digitales con audiolibros en un espacio silencioso. ¿A qué sala debe ir?",
    salaCorrecta: "Biblioteca",
    pistaExtra: "Pista: Está en la Planta Alta de la escuela.",
    recompensa: "semilla-principito",
    explicacion: "¡Excelente! En la Biblioteca Central tenemos computadoras con cuentos interactivos y audiolibros accesibles."
  },
  {
    pregunta: "Caperucita Roja quiere sentarse a la sombra de los árboles a leer un cuento de la selva bajo el sol. ¿Dónde está?",
    salaCorrecta: "Patio Central",
    pistaExtra: "Pista: Es el espacio verde y abierto de recreos en la Planta Baja.",
    recompensa: "semilla-selva",
    explicacion: "¡Es correcto! El Patio Central y su Jardín de Lectura es el lugar ideal para disfrutar de una lectura al aire libre."
  },
  {
    pregunta: "El Gato con Botas va a llevar una 'Caja Viajera' con libros ilustrados para los niños que aprenden las primeras letras. ¿En qué salón se encuentra?",
    salaCorrecta: "Aulas 1-2",
    pistaExtra: "Pista: Es el aula del Primer Ciclo escolar.",
    recompensa: "semilla-caperucita",
    explicacion: "¡Muy bien! Las Cajas Viajeras llevan alegría y hermosas historias ilustradas a los más pequeños del primer ciclo."
  },
  {
    pregunta: "Los alumnos del club de lectura quieren reunirse a merendar mientras debaten sobre novelas de aventuras. ¿Dónde es el encuentro?",
    salaCorrecta: "Cafetería",
    pistaExtra: "Pista: Es el lugar donde se realizan los 'Cafés Literarios' con merienda.",
    recompensa: "semilla-botas",
    explicacion: "¡Brillante! La Cafetería y Comedor acoge nuestros Cafés Literarios de los viernes con ricas meriendas."
  }
];

const COORDENADAS_SALAS = {
  "Entrada": {
    visual: { x: 16.66, y: 25 },
    calle: { x: 33.33, y: 25 },
    puerta: "right",
    direccionPuerta: "Salida hacia Calle Oeste"
  },
  "Patio Central": {
    visual: { x: 50, y: 25 },
    calle: { x: 50, y: 38 },
    puerta: "bottom",
    direccionPuerta: "Acceso por Plaza Central"
  },
  "Aulas 3-4": {
    visual: { x: 83.33, y: 25 },
    calle: { x: 66.66, y: 25 },
    puerta: "left",
    direccionPuerta: "Salida hacia Calle Este"
  },
  "Aulas 1-2": {
    visual: { x: 16.66, y: 75 },
    calle: { x: 33.33, y: 75 },
    puerta: "right",
    direccionPuerta: "Salida hacia Calle Oeste"
  },
  "Biblioteca": {
    visual: { x: 50, y: 75 },
    calle: { x: 50, y: 62 },
    puerta: "top",
    direccionPuerta: "Acceso Principal por Plaza Central"
  },
  "Cafetería": {
    visual: { x: 83.33, y: 75 },
    calle: { x: 66.66, y: 75 },
    puerta: "left",
    direccionPuerta: "Salida hacia Calle Este"
  }
};

/* Componente Ilustrado de Donato la Tortuga Sabia */
function DonatoAvatar({ isWalking }) {
  return (
    <div className={`donato-character ${isWalking ? "walking-anim" : "idle-anim"}`}>
      <svg
        viewBox="0 0 100 100"
        className="donato-svg"
        aria-hidden="true"
      >
        {/* Sombra de suelo */}
        <ellipse cx="50" cy="78" rx="32" ry="11" fill="rgba(0, 0, 0, 0.22)" />

        {/* Patitas traseras */}
        <g className="donato-leg leg-back-left">
          <ellipse cx="26" cy="66" rx="9" ry="6" fill="#15803d" stroke="#14532d" strokeWidth="2" />
          <circle cx="20" cy="67" r="2" fill="#86efac" />
        </g>
        <g className="donato-leg leg-back-right">
          <ellipse cx="74" cy="66" rx="9" ry="6" fill="#15803d" stroke="#14532d" strokeWidth="2" />
          <circle cx="80" cy="67" r="2" fill="#86efac" />
        </g>

        {/* Patitas delanteras */}
        <g className="donato-leg leg-front-left">
          <ellipse cx="22" cy="38" rx="12" ry="7" fill="#16a34a" stroke="#15803d" strokeWidth="2" transform="rotate(-20 22 38)" />
          <circle cx="15" cy="35" r="2.5" fill="#86efac" />
        </g>
        <g className="donato-leg leg-front-right">
          <ellipse cx="78" cy="38" rx="12" ry="7" fill="#16a34a" stroke="#15803d" strokeWidth="2" transform="rotate(20 78 38)" />
          <circle cx="85" cy="35" r="2.5" fill="#86efac" />
        </g>

        {/* Colita */}
        <polygon points="50,84 45,74 55,74" fill="#15803d" stroke="#14532d" strokeWidth="1.5" />

        {/* Caparazón Base */}
        <ellipse cx="50" cy="52" rx="30" ry="26" fill="#14532d" stroke="#052e16" strokeWidth="2.5" />
        <ellipse cx="50" cy="50" rx="27" ry="23" fill="#15803d" />

        {/* Placas hexagonales del caparazón */}
        <polygon points="50,34 62,42 62,56 50,64 38,56 38,42" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
        <polygon points="50,38 58,44 58,54 50,60 42,54 42,44" fill="#4ade80" />

        <polygon points="38,42 50,34 40,29 28,36" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />
        <polygon points="62,42 50,34 60,29 72,36" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />
        <polygon points="38,56 50,64 42,71 28,64" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />
        <polygon points="62,56 50,64 58,71 72,64" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />

        {/* Escudo / Emblema dorado de lectura en el centro del caparazón */}
        <circle cx="50" cy="49" r="6" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
        <path d="M 47 49 Q 50 46 53 49 Q 50 52 47 49" fill="#ca8a04" />

        {/* Cabeza */}
        <ellipse cx="50" cy="22" rx="14" ry="12" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" />
        {/* Mejillas */}
        <circle cx="41" cy="25" r="3" fill="#fca5a5" opacity="0.85" />
        <circle cx="59" cy="25" r="3" fill="#fca5a5" opacity="0.85" />

        {/* Sonrisa */}
        <path d="M 46 25 Q 50 29 54 25" stroke="#14532d" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* Ojos */}
        <ellipse cx="44" cy="18" rx="4.5" ry="5" fill="#ffffff" stroke="#14532d" strokeWidth="1.5" />
        <circle cx="44.5" cy="18" r="2.8" fill="#1e293b" />
        <circle cx="43" cy="16.5" r="1.2" fill="#ffffff" />

        <ellipse cx="56" cy="18" rx="4.5" ry="5" fill="#ffffff" stroke="#14532d" strokeWidth="1.5" />
        <circle cx="55.5" cy="18" r="2.8" fill="#1e293b" />
        <circle cx="54" cy="16.5" r="1.2" fill="#ffffff" />

        {/* Anteojos redondos dorados icónicos de Donato */}
        <circle cx="44" cy="18" r="6.8" fill="none" stroke="#d97706" strokeWidth="2.2" />
        <circle cx="56" cy="18" r="6.8" fill="none" stroke="#d97706" strokeWidth="2.2" />
        <path d="M 49.5 18 Q 50 16 50.5 18" stroke="#d97706" strokeWidth="2.2" fill="none" />
        <line x1="37" y1="18" x2="34" y2="17" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
        <line x1="63" y1="18" x2="66" y2="17" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function Home({ usuario }) {
  const [totalLibros, setTotalLibros] = useState(0);
  const [todosEventos, setTodosEventos] = useState([]);
  const [todosLibros, setTodosLibros] = useState([]);

  const [salaSeleccionada, setSalaSeleccionada] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filtroPiso, setFiltroPiso] = useState("todos"); // "todos" | "baja" | "alta" | "actividades"
  const [mostrarPistaExtra, setMostrarPistaExtra] = useState(false);

  // Región viva para el Narrador de Windows
  const [anuncioMapa, setAnuncioMapa] = useState("");
  const [anuncioJuego, setAnuncioJuego] = useState("");

  // Estados de la Tortuga
  const [turtlePos, setTurtlePos] = useState({ x: 32, y: 22 });
  const [turtleAngle, setTurtleAngle] = useState(180);
  const [isWalking, setIsWalking] = useState(false);
  const [salaMascota, setSalaMascota] = useState("Entrada");
  const [estadoDonato, setEstadoDonato] = useState("¡Hola! Hacé clic en una sala");
  const prevPos = useRef({ x: 32, y: 22 });

  // Estados del Modo Juego
  const [juegoIniciado, setJuegoIniciado] = useState(false);
  const [juegoPaso, setJuegoPaso] = useState(0);
  const [juegoFeedback, setJuegoFeedback] = useState("");
  const [juegoAcierto, setJuegoAcierto] = useState(false);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const libros = await obtenerLibros();
        const eventos = await obtenerEventos();
        setTotalLibros(libros.length);
        setTodosEventos(eventos);
        setTodosLibros(libros);
      } catch (err) {
        console.error("Error al cargar datos en Home:", err);
      }
    };
    cargarDatos();
  }, []);

  const { hoy, horaActual } = useMemo(() => {
    const ahora = new Date();
    const año = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, "0");
    const dia = String(ahora.getDate()).padStart(2, "0");
    const horas = String(ahora.getHours()).padStart(2, "0");
    const minutos = String(ahora.getMinutes()).padStart(2, "0");
    return {
      hoy: `${año}-${mes}-${dia}`,
      horaActual: `${horas}:${minutos}`
    };
  }, []);

  const normalizarSala = (nombre) => (nombre || "").toLowerCase().replace(/s\b/g, "").trim();

  const eventosActivos = useMemo(() => {
    const futuros = todosEventos.filter((e) => {
      if (e.fecha < hoy) return false;
      if (e.fecha === hoy && e.hora && e.hora < horaActual) return false;
      return true;
    });
    return futuros.length > 0 ? futuros : todosEventos;
  }, [todosEventos, hoy, horaActual]);

  const salasConEventos = useMemo(() => {
    const conjunto = new Set();
    eventosActivos.forEach((e) => {
      const nombreNorm = normalizarSala(e.lugar);
      Object.keys(COORDENADAS_SALAS).forEach((salaKey) => {
        const sNorm = normalizarSala(salaKey);
        if (sNorm === nombreNorm || sNorm.includes(nombreNorm) || nombreNorm.includes(sNorm)) {
          conjunto.add(salaKey);
        }
      });
    });
    return conjunto;
  }, [eventosActivos]);

  const handleCerrarModal = useCallback(() => {
    setModalAbierto(false);
    setSalaSeleccionada(null);
  }, []);

  const obtenerRutaPasos = (origen, destino) => {
    const c1 = COORDENADAS_SALAS[origen]?.calle || { x: 50, y: 50 };
    const c2 = COORDENADAS_SALAS[destino]?.calle || { x: 50, y: 50 };
    if (origen === destino) return [c2];

    const pasos = [];
    pasos.push(c1);

    // 1. Moverse hacia la Avenida Central (y = 50) si no estamos en ella
    if (c1.y !== 50) {
      pasos.push({ x: c1.x, y: 50 });
    }

    // 2. Si cambiamos de columna (x diferente), transitar por la Avenida Central
    if (c1.x !== c2.x) {
      // Si cruzamos entre el lado oeste y el este o viceversa, pasar por la Plaza Central (x: 50)
      if ((c1.x < 45 && c2.x > 55) || (c1.x > 55 && c2.x < 45)) {
        pasos.push({ x: 50, y: 50 });
      }
      pasos.push({ x: c2.x, y: 50 });
    }

    // 3. Subir/bajar hacia la entrada de la sala destino
    if (c2.y !== 50) {
      pasos.push(c2);
    }

    return pasos;
  };

  const handleSeleccionarSala = (nombreSala) => {
    if (isWalking) return;

    const ruta = obtenerRutaPasos(salaMascota, nombreSala);
    const info = DETALLE_AULAS[nombreSala];
    setAnuncioMapa(`Donato la tortuga avanza por las calles hacia ${info?.titulo || nombreSala}.`);
    setEstadoDonato(`Avanzando hacia ${nombreSala}...`);

    const ejecutarCaminata = (listaPasos) => {
      if (listaPasos.length === 0) {
        setIsWalking(false);
        setSalaMascota(nombreSala);
        setEstadoDonato(`¡Llegamos a ${nombreSala}!`);

        if (juegoIniciado && !juegoAcierto) {
          const pasoActual = PISTAS_JUEGO[juegoPaso];
          if (nombreSala.toLowerCase() === pasoActual.salaCorrecta.toLowerCase()) {
            setJuegoFeedback(pasoActual.explicacion);
            setJuegoAcierto(true);
            const recompensaLibro = todosLibros.find((l) => l.id === pasoActual.recompensa);
            const recompensaText = recompensaLibro ? `. Recompensa desbloqueada: libro ${recompensaLibro.titulo}.` : "";
            setAnuncioJuego(`¡Correcto! Encontraste el lugar: ${info?.titulo}. ${pasoActual.explicacion}${recompensaText} Presioná la tecla Tabulador para ir al botón de Siguiente Acertijo o Leer Cuento.`);
            setEstadoDonato("⭐ ¡Acertaste el lugar!");
          } else {
            setJuegoFeedback("❌ Aquí no está el personaje. ¡Probá en otra sala del plano escolar!");
            setAnuncioJuego("Aquí no está. Probá seleccionando otra sala en el plano escolar.");
            setEstadoDonato("❓ Aquí no está... ¡Probá otra sala!");
          }
        } else if (!juegoIniciado) {
          setSalaSeleccionada(nombreSala);
          setModalAbierto(true);
          setAnuncioMapa(`Sala seleccionada: ${info?.titulo || nombreSala}. Ventana de información abierta.`);
        }
        return;
      }

      const [siguientePaso, ...resto] = listaPasos;
      const dx = siguientePaso.x - prevPos.current.x;
      const dy = siguientePaso.y - prevPos.current.y;

      if (dx !== 0 || dy !== 0) {
        const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        setTurtleAngle(angle);
      }

      prevPos.current = siguientePaso;
      setIsWalking(true);
      setTurtlePos(siguientePaso);

      setTimeout(() => {
        ejecutarCaminata(resto);
      }, 420);
    };

    ejecutarCaminata(ruta);
  };

  const iniciarJuego = () => {
    setJuegoIniciado(true);
    setJuegoPaso(0);
    setJuegoFeedback("");
    setJuegoAcierto(false);
    setMostrarPistaExtra(false);
    setAnuncioJuego(`¡Misión iniciada! Acertijo 1 de ${PISTAS_JUEGO.length}: ${PISTAS_JUEGO[0].pregunta}`);
  };

  const siguientePista = () => {
    if (juegoPaso < PISTAS_JUEGO.length - 1) {
      const siguiente = juegoPaso + 1;
      setJuegoPaso(siguiente);
      setJuegoFeedback("");
      setJuegoAcierto(false);
      setMostrarPistaExtra(false);
      setAnuncioJuego(`Acertijo ${siguiente + 1} de ${PISTAS_JUEGO.length}: ${PISTAS_JUEGO[siguiente].pregunta}`);
    } else {
      setJuegoIniciado(false);
      setJuegoPaso(0);
      setJuegoFeedback("🎉 ¡Felicidades! Completaste toda la búsqueda con la tortuga sabia Donato.");
      setJuegoAcierto(false);
      setMostrarPistaExtra(false);
      setAnuncioJuego("🎉 ¡Felicidades! Has completado con éxito toda la misión de Donato.");
    }
  };

  const infoSala = salaSeleccionada ? DETALLE_AULAS[salaSeleccionada] : null;

  const eventosEnSala = useMemo(() => {
    if (!salaSeleccionada) return [];
    const salaNorm = normalizarSala(salaSeleccionada);
    return eventosActivos.filter((e) => {
      const eNorm = normalizarSala(e.lugar);
      return eNorm === salaNorm || eNorm.includes(salaNorm) || salaNorm.includes(eNorm);
    });
  }, [salaSeleccionada, eventosActivos]);

  const libroRecomendado = useMemo(() => {
    if (juegoIniciado && juegoAcierto) {
      const pasoActual = PISTAS_JUEGO[juegoPaso];
      return todosLibros.find((l) => l.id === pasoActual.recompensa);
    }
    if (!infoSala) return null;
    return todosLibros.find((l) => l.id === infoSala.material);
  }, [juegoIniciado, juegoAcierto, juegoPaso, infoSala, todosLibros]);

  // Filtrado de salas para la vista
  const salasFiltradas = useMemo(() => {
    const todas = Object.keys(COORDENADAS_SALAS);
    if (filtroPiso === "baja") {
      return todas.filter((s) => DETALLE_AULAS[s]?.piso === "Planta Baja");
    }
    if (filtroPiso === "alta") {
      return todas.filter((s) => DETALLE_AULAS[s]?.piso === "Planta Alta");
    }
    if (filtroPiso === "actividades") {
      return todas.filter((s) => salasConEventos.has(s));
    }
    return todas;
  }, [filtroPiso, salasConEventos]);

  return (
    <div className="home-page">
      {/* Anunciador en vivo para el Narrador de Windows */}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {anuncioMapa}
      </div>

      {/* Anunciador asertivo exclusivo para eventos inmediatos del Juego */}
      <div
        className="sr-only"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        {anuncioJuego}
      </div>

      {/* Hero Section */}
      <section className="hero-banner" aria-labelledby="hero-title">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={16} aria-hidden="true" />
            <span>Biblioteca Escuela Anexa</span>
          </div>
          <h1 id="hero-title" className="hero-title">
            Tu puerta de entrada al universo de la lectura
          </h1>
          <p className="hero-subtitle">
            Explorá nuestra colección de libros físicos, cuentos digitales interactivos, talleres escolares y un plano escolar accesible para descubrir cada rincón.
          </p>
          <div className="hero-buttons">
            <Link to="/catalog" className="btn-hero-primary">
              <BookOpen size={20} aria-hidden="true" />
              <span>Explorar Catálogo</span>
            </Link>
            <Link to="/activity" className="btn-hero-secondary">
              <CalendarDays size={20} aria-hidden="true" />
              <span>Ver Actividades</span>
            </Link>
            <Link to="/accessibility" className="btn-hero-secondary" style={{ background: "rgba(255,255,255,0.12)" }}>
              <ShieldCheck size={20} aria-hidden="true" />
              <span>Accesibilidad (Narrador)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Estadísticas Rápidas */}
      <section className="stats-grid" aria-label="Resumen rápido de la biblioteca">
        <div className="stat-card">
          <div className="stat-icon-wrap stat-icon-blue">
            <BookOpen size={26} aria-hidden="true" />
          </div>
          <div>
            <div className="stat-number">{totalLibros}</div>
            <div className="stat-label"><span className="sr-only">Total de </span>Libros en Colección</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap stat-icon-amber">
            <CalendarDays size={26} aria-hidden="true" />
          </div>
          <div>
            <div className="stat-number">{eventosActivos.length}</div>
            <div className="stat-label"><span className="sr-only">Cantidad de </span>Actividades Próximas</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap stat-icon-green">
            <MapPin size={26} aria-hidden="true" />
          </div>
          <div>
            <div className="stat-number">6</div>
            <div className="stat-label"><span className="sr-only">Total de </span>Espacios en el Plano</div>
          </div>
        </div>
      </section>

      {/* Minijuego: Búsqueda del Tesoro Literario con Donato la Tortuga */}
      <section className="game-section" aria-labelledby="titulo-juego">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h2 id="titulo-juego" className="game-title">
              <Gamepad2 size={26} aria-hidden="true" />
              Misión: El Tesoro de la Tortuga Sabia
            </h2>
            <p style={{ margin: 0, opacity: 0.9, fontSize: "0.95rem", maxWidth: "600px" }}>
              ¡Ayudá a Donato, la mascota con anteojos de la biblioteca, a resolver acertijos escolares! Seleccioná las salas en el plano para avanzar.
            </p>
          </div>

          {!juegoIniciado && (
            <button
              type="button"
              onClick={iniciarJuego}
              className="btn-hero-primary"
              style={{ background: "#ffffff", color: "var(--color-primary-900)", fontWeight: "700" }}
            >
              Comenzar Misión Literaria
            </button>
          )}
        </div>

        {!juegoIniciado && juegoFeedback && (
          <p style={{ marginTop: "1rem", color: "#a7f3d0", fontWeight: "600" }} role="status">
            {juegoFeedback}
          </p>
        )}

        {juegoIniciado && (
          <div className="game-card" role="region" aria-label="Acertijo literario en curso">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: "700", background: "rgba(255,255,255,0.2)", padding: "0.25rem 0.65rem", borderRadius: "99px" }}>
                Acertijo {juegoPaso + 1} de {PISTAS_JUEGO.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setJuegoIniciado(false);
                  setAnuncioJuego("Misión literaria cancelada. Volviendo al plano libre.");
                }}
                style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.4)", color: "#ffffff", fontSize: "0.82rem", padding: "0.25rem 0.6rem", borderRadius: "6px", cursor: "pointer" }}
                aria-label="Salir de la misión literaria"
              >
                Salir del juego
              </button>
            </div>

            <p className="game-question">
              <span aria-hidden="true">🧩 </span>
              {PISTAS_JUEGO[juegoPaso].pregunta}
            </p>

            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap", marginTop: "0.5rem" }}>
              <button
                type="button"
                onClick={() => {
                  const nuevo = !mostrarPistaExtra;
                  setMostrarPistaExtra(nuevo);
                  if (nuevo) {
                    setAnuncioJuego(`Pista extra: ${PISTAS_JUEGO[juegoPaso].pistaExtra}`);
                  }
                }}
                style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#ffffff", padding: "0.3rem 0.7rem", borderRadius: "6px", fontSize: "0.82rem", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
              >
                <HelpCircle size={15} aria-hidden="true" />
                <span>{mostrarPistaExtra ? "Ocultar pista" : "Pedir pista"}</span>
              </button>

              {mostrarPistaExtra && (
                <span style={{ fontSize: "0.88rem", color: "#fef08a", fontWeight: "600" }} role="status">
                  {PISTAS_JUEGO[juegoPaso].pistaExtra}
                </span>
              )}
            </div>

            {/* Listado de Opciones para Responder */}
            {!juegoAcierto && (
              <div style={{ marginTop: "1.25rem", borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: "1rem" }}>
                <p style={{ margin: "0 0 0.75rem", fontSize: "0.88rem", fontWeight: "700", opacity: 0.9 }}>
                  Seleccioná la respuesta en la lista:
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.6rem" }}>
                  {Object.keys(COORDENADAS_SALAS).map((nombreSala) => {
                    const infoSalaDet = DETALLE_AULAS[nombreSala];
                    return (
                      <button
                        key={nombreSala}
                        type="button"
                        onClick={() => handleSeleccionarSala(nombreSala)}
                        style={{
                          background: "rgba(255, 255, 255, 0.1)",
                          border: "1px solid rgba(255, 255, 255, 0.3)",
                          color: "#ffffff",
                          padding: "0.55rem 0.75rem",
                          borderRadius: "8px",
                          fontSize: "0.85rem",
                          fontWeight: "600",
                          textAlign: "left",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.25)";
                          e.currentTarget.style.borderColor = "#ffffff";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                          e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.3)";
                        }}
                        aria-label={`Responder: ${infoSalaDet?.titulo || nombreSala}`}
                      >
                        <span aria-hidden="true">📍 </span>
                        <span>{nombreSala}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {juegoFeedback && (
              <div className={`game-feedback ${juegoAcierto ? "success" : "error"}`} role="status">
                <p style={{ margin: 0 }}>{juegoFeedback}</p>
                {juegoAcierto && libroRecomendado && (
                  <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                    <Award size={20} color="#fbbf24" aria-hidden="true" />
                    <span>¡Recompensa desbloqueada: <strong>{libroRecomendado.titulo}</strong>!</span>
                    <Link
                      to={`/viewer/${libroRecomendado.id}`}
                      style={{ background: "#ffffff", color: "#1e1b4b", padding: "0.4rem 0.8rem", borderRadius: "6px", fontWeight: "700", textDecoration: "none", fontSize: "0.85rem" }}
                    >
                      Leer Cuento
                    </Link>
                  </div>
                )}
              </div>
            )}

            {juegoAcierto && (
              <div style={{ marginTop: "1rem" }}>
                <button
                  type="button"
                  onClick={siguientePista}
                  className="btn-hero-primary"
                  style={{ background: "#ffffff", color: "var(--color-primary-900)", fontWeight: "700" }}
                >
                  <span>{juegoPaso < PISTAS_JUEGO.length - 1 ? "Siguiente Acertijo" : "Completar Misión"}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Plano Escolar Interactivo y Arquitectónico */}
      <section className="school-map-card" aria-labelledby="titulo-mapa">
        <div className="section-header-row">
          <div className="section-title-wrap">
            <h2 id="titulo-mapa">
              <HomeIcon className="stat-icon-blue" style={{ width: "32px", height: "32px", borderRadius: "8px", padding: "4px" }} aria-hidden="true" />
              Plano Interactivo del Edificio Escolar
            </h2>
            <p>
              {juegoIniciado ? (
                <span>
                  <span aria-hidden="true">🎯 </span>
                  <span>Modo Misión activo: Seleccioná en el plano la sala que responde al acertijo.</span>
                </span>
              ) : (
                <span>Hacé clic en cualquier sala o aula para que la mascota Donato te guíe y descubras sus actividades y lecturas recomendadas.</span>
              )}
            </p>
          </div>
        </div>

        {/* Pestañas de Filtro / Pisos */}
        <div className="map-floor-tabs" role="tablist" aria-label="Filtros por piso del plano escolar">
          <button
            type="button"
            role="tab"
            aria-selected={filtroPiso === "todos"}
            aria-label="Ver todos los 6 espacios de la escuela"
            className={`map-floor-tab ${filtroPiso === "todos" ? "active" : ""}`}
            onClick={() => setFiltroPiso("todos")}
          >
            <Layers size={16} aria-hidden="true" />
            <span>Todos los Espacios (6)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={filtroPiso === "baja"}
            aria-label="Filtrar por Planta Baja, 5 salas"
            className={`map-floor-tab ${filtroPiso === "baja" ? "active" : ""}`}
            onClick={() => setFiltroPiso("baja")}
          >
            <span>Planta Baja (5 salas)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={filtroPiso === "alta"}
            aria-label="Filtrar por Planta Alta, Biblioteca Central"
            className={`map-floor-tab ${filtroPiso === "alta" ? "active" : ""}`}
            onClick={() => setFiltroPiso("alta")}
          >
            <Library size={16} aria-hidden="true" />
            <span>Planta Alta (Biblioteca Central)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={filtroPiso === "actividades"}
            aria-label={`Filtrar salas con actividades hoy, ${salasConEventos.size} ${salasConEventos.size === 1 ? 'espacio' : 'espacios'}`}
            className={`map-floor-tab ${filtroPiso === "actividades" ? "active" : ""}`}
            onClick={() => setFiltroPiso("actividades")}
          >
            <CalendarDays size={16} aria-hidden="true" />
            <span>Con Actividades Hoy ({salasConEventos.size})</span>
          </button>
        </div>

        {/* Indicador de Desplazamiento para Dispositivos Móviles */}
        <div className="mobile-scroll-hint" aria-hidden="true">
          <span>👆 Deslizá con el dedo para recorrer el plano o tocá las salas abajo</span>
        </div>

        {/* Canvas del Plano Escolar */}
        <div
          className="map-canvas-container"
          role="region"
          aria-label="Representación visual del plano escolar de la Escuela Anexa con calles y pasillos transitables"
        >
          <div className="map-stage">
            {/* Red de Calles y Pasillos Arquitectónicos */}
            <div className="map-hallways" aria-hidden="true">
              {/* Avenida Central Horizontal */}
              <div className="map-corridor-h">
                <div className="street-paving-texture" />
                <div className="street-marking-line" />
                <div className="street-crosswalk crosswalk-west">
                  <span className="crosswalk-bar" />
                  <span className="crosswalk-bar" />
                  <span className="crosswalk-bar" />
                  <span className="crosswalk-bar" />
                </div>
                <div className="street-crosswalk crosswalk-east">
                  <span className="crosswalk-bar" />
                  <span className="crosswalk-bar" />
                  <span className="crosswalk-bar" />
                  <span className="crosswalk-bar" />
                </div>
                <div className="street-signboard street-signboard-h">
                  <span className="street-sign-icon" aria-hidden="true">🛣️</span>
                  <span className="street-sign-text">Pasillo Central "Av. del Lector"</span>
                </div>
              </div>

              {/* Calle Vertical Oeste (Entrada - Aulas 1-2) */}
              <div className="map-corridor-v map-corridor-v-west">
                <div className="street-paving-texture" />
                <div className="street-marking-line-v" />
                <div className="street-signboard street-signboard-v">
                  <span className="street-sign-text">Calle Oeste</span>
                </div>
              </div>

              {/* Calle Vertical Este (Aulas 3-4 - Cafetería) */}
              <div className="map-corridor-v map-corridor-v-east">
                <div className="street-paving-texture" />
                <div className="street-marking-line-v" />
                <div className="street-signboard street-signboard-v">
                  <span className="street-sign-text">Calle Este</span>
                </div>
              </div>

              {/* Plaza Central / Cruce Escolar */}
              <div className="map-central-plaza">
                <div className="plaza-ring" />
                <div className="plaza-compass">
                  <span className="plaza-star" aria-hidden="true">🧭</span>
                  <span className="plaza-label">Plaza Central</span>
                </div>
              </div>
            </div>

            <div className="map-grid">
              {Object.keys(COORDENADAS_SALAS).map((nombreSala) => {
                const info = DETALLE_AULAS[nombreSala];
                const salaCoord = COORDENADAS_SALAS[nombreSala];
                const IconComponent = info?.icono || MapPin;
                const tieneActividad = salasConEventos.has(nombreSala);
                const esActiva = salaMascota === nombreSala;
                const estaFiltrada = salasFiltradas.includes(nombreSala);

                const eventosContar = eventosActivos.filter((e) => {
                  const eNorm = normalizarSala(e.lugar);
                  const sNorm = normalizarSala(nombreSala);
                  return eNorm === sNorm || eNorm.includes(sNorm) || sNorm.includes(eNorm);
                }).length;

                return (
                  <button
                    key={nombreSala}
                    type="button"
                    className={`map-room map-room-card ${esActiva ? "active-room" : ""} ${!estaFiltrada ? "room-dimmed" : ""}`}
                    onClick={() => handleSeleccionarSala(nombreSala)}
                    aria-label={`Espacio: ${info?.titulo || nombreSala}. Ubicación: ${info?.piso}. ${tieneActividad ? `Cuenta con ${eventosContar} ${eventosContar === 1 ? 'actividad programada' : 'actividades programadas'}.` : 'Sin actividades programadas hoy.'} ${esActiva ? 'La mascota Donato se encuentra aquí actualmente.' : 'Presiona Enter para enviar a Donato aquí y ver detalles.'}`}
                    aria-current={esActiva ? "location" : undefined}
                  >
                    {/* Indicador de Puerta / Acceso a la Calle */}
                    <div className={`room-door-marker door-${salaCoord?.puerta || "bottom"}`} aria-hidden="true" title={salaCoord?.direccionPuerta}>
                      <span className="door-mat" />
                      <span className="door-label">🚪 Puerta</span>
                    </div>

                    <div className="map-room-header" aria-hidden="true">
                      <div className="map-room-title">
                        <div className={`map-room-icon-wrap icon-${info?.colorTema || "blue"}`}>
                          <IconComponent size={22} />
                        </div>
                        <div>
                          <span className="room-title-text">{nombreSala}</span>
                          <span className="room-floor-badge">{info?.piso}</span>
                        </div>
                      </div>
                    </div>

                    <p className="map-room-desc" aria-hidden="true">{info?.descripcion}</p>

                    <div className="map-room-footer" aria-hidden="true">
                      <span className="map-room-tag">
                        {info?.accesibilidad ? "♿ Accesible" : "Estándar"}
                      </span>
                      {tieneActividad && (
                        <span className="map-room-tag tag-activity">
                          ⭐ {eventosContar} {eventosContar === 1 ? "actividad" : "actividades"}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mascota Tortuga Sabia Donato */}
            <div
              className={`turtle-mascot-container ${isWalking ? "is-moving" : "is-stationary"}`}
              style={{
                left: `${turtlePos.x}%`,
                top: `${turtlePos.y}%`
              }}
              aria-hidden="true"
            >
              {/* Anillos de pulso y localización en el suelo */}
              <div className="turtle-pulse-ring" />
              <div className="turtle-glow-base" />

              {/* Globo de diálogo flotante / Estado de Donato (siempre vertical y legible) */}
              <div className="turtle-speech-bubble">
                <div className="turtle-badge-header">
                  <span className="turtle-badge-icon">🐢</span>
                  <span className="turtle-badge-name">Donato</span>
                </div>
                <span className="turtle-status-text">{estadoDonato}</span>
                <div className="turtle-bubble-arrow" />
              </div>

              {/* Cuerpo animado y rotatorio de la Tortuga */}
              <div
                className="turtle-body-rotator"
                style={{
                  transform: `rotate(${turtleAngle}deg)`
                }}
              >
                <DonatoAvatar isWalking={isWalking} />
              </div>
            </div>
          </div>
        </div>

        {/* Selector de Acceso Rápido por Teclado */}
        <div style={{ marginTop: "1.5rem" }}>
          <span style={{ fontSize: "0.88rem", fontWeight: "700", color: "var(--color-text-muted)", display: "block", marginBottom: "0.6rem" }}>
            Navegación Rápida por Espacios:
          </span>
          <div className="map-quick-links" role="group" aria-label="Navegación rápida por espacios del edificio escolar">
            {Object.keys(COORDENADAS_SALAS).map((nombreSala) => {
              const info = DETALLE_AULAS[nombreSala];
              const esSeleccionada = salaMascota === nombreSala;
              return (
                <button
                  key={nombreSala}
                  type="button"
                  className={`map-nav-btn ${esSeleccionada ? "selected" : ""}`}
                  onClick={() => handleSeleccionarSala(nombreSala)}
                  aria-label={`Ir a ${info?.titulo || nombreSala}, ubicada en ${info?.piso}.${esSeleccionada ? ' (Ubicación actual de Donato)' : ''}`}
                  aria-pressed={esSeleccionada}
                >
                  <span aria-hidden="true">{nombreSala} ({info?.piso === "Planta Alta" ? "Planta Alta" : "Planta Baja"})</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modal Accesible de Detalle de Sala */}
      <Modal
        isOpen={modalAbierto && Boolean(infoSala)}
        onClose={handleCerrarModal}
        title={infoSala?.titulo || "Detalles del Espacio"}
        maxWidth="620px"
      >
        {infoSala && (
          <div className="room-modal-content">
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap" }}>
              <span className="map-room-tag" style={{ background: "var(--color-primary-100)", color: "var(--color-primary-800)", fontWeight: "700" }}>
                <span aria-hidden="true">📍 </span>
                <span><span className="sr-only">Ubicación de planta: </span>{infoSala.piso}</span>
              </span>
            </div>

            <div style={{ marginBottom: "1.25rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700", marginBottom: "0.4rem" }}>Sobre este espacio</h3>
              <p style={{ color: "var(--color-text-muted)", margin: 0, lineHeight: 1.6 }}>{infoSala.descripcion}</p>
            </div>

            <div style={{ background: "var(--color-primary-50)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-primary-200)", marginBottom: "1.25rem" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: "700", color: "var(--color-primary-800)", marginBottom: "0.3rem" }}>
                ¿Cómo interactúa la Biblioteca aquí?
              </h3>
              <p style={{ color: "var(--color-primary-900)", margin: 0, fontSize: "0.92rem", lineHeight: 1.5 }}>
                {infoSala.interaccion}
              </p>
            </div>

            {eventosEnSala.length > 0 && (
              <div style={{ marginBottom: "1.25rem" }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: "700", marginBottom: "0.5rem" }}>
                  Actividades programadas en esta sala ({eventosEnSala.length})
                </h3>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {eventosEnSala.map((ev) => (
                    <li
                      key={ev.id}
                      style={{ background: "var(--color-bg-app)", padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}
                      aria-label={`Actividad: ${ev.titulo}. Fecha: ${formatearFechaAccesible(ev.fecha)}.${ev.hora ? ` Horario: ${formatearHoraAccesible(ev.hora)}.` : ""} Tipo: ${ev.tipo}.`}
                    >
                      <strong style={{ display: "block", color: "var(--color-text-main)" }} aria-hidden="true">
                        {ev.titulo}
                      </strong>
                      <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }} aria-hidden="true">
                        📅 {formatearFechaVisual(ev.fecha)}
                        {ev.hora && ` | ⏰ ${ev.hora} hs`}
                        {` — 🏷️ ${ev.tipo}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {libroRecomendado && (
              <div style={{ background: "var(--color-bg-app)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
                <h3 style={{ fontSize: "0.95rem", fontWeight: "700", marginBottom: "0.5rem" }}>Lectura Sugerida para este Espacio</h3>
                <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                  <img
                    src={libroRecomendado.imagen}
                    alt={`Portada ilustrada del libro ${libroRecomendado.titulo}`}
                    style={{ width: "65px", height: "90px", objectFit: "cover", borderRadius: "6px", border: "1px solid var(--color-border)" }}
                  />
                  <div style={{ flex: 1, minWidth: "180px" }}>
                    <h4 style={{ margin: 0, fontSize: "1rem" }}>{libroRecomendado.titulo}</h4>
                    <p style={{ margin: "0.2rem 0 0.6rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                      {libroRecomendado.autor} — <em>{libroRecomendado.categoria}</em>
                    </p>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <Link
                        to={`/viewer/${libroRecomendado.id}`}
                        className="btn-read-digital"
                        style={{ padding: "0.4rem 0.8rem", fontSize: "0.82rem", display: "inline-flex", textDecoration: "none" }}
                        onClick={handleCerrarModal}
                      >
                        Abrir Cuento Digital
                      </Link>
                      <Link
                        to="/catalog"
                        style={{ padding: "0.4rem 0.8rem", fontSize: "0.82rem", display: "inline-flex", background: "transparent", border: "1px solid var(--color-border)", borderRadius: "6px", color: "var(--color-text-main)", textDecoration: "none", fontWeight: "600" }}
                        onClick={handleCerrarModal}
                      >
                        Ver en Catálogo
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Home;