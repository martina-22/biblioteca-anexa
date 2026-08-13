import { supabase } from "./supabase.js";

const obtenerFechaRelativa = (dias) => {
  const f = new Date();
  f.setDate(f.getDate() + dias);
  return f.toISOString().split("T")[0];
};

const EVENTOS_SEMILLA = [
  {
    id: "semilla-evento-1",
    titulo: "Lectura de Leyendas",
    fecha: obtenerFechaRelativa(1),
    hora: "10:30",
    lugar: "Patio Central",
    participantes: 20,
    tipo: "Lectura",
    descripcion: "Lectura abierta de leyendas tradicionales argentinas y mitos escolares bajo el sol."
  },
  {
    id: "semilla-evento-2",
    titulo: "Taller de Cuentos Susurrados",
    fecha: obtenerFechaRelativa(2),
    hora: "14:00",
    lugar: "Aulas 1-2",
    participantes: 15,
    tipo: "Taller",
    descripcion: "Taller interactivo de expresión oral y susurradores poéticos para los más pequeños."
  },
  {
    id: "semilla-evento-3",
    titulo: "Maratón de Cuentos Digitales",
    fecha: obtenerFechaRelativa(3),
    hora: "16:00",
    lugar: "Biblioteca",
    participantes: 35,
    tipo: "Evento",
    descripcion: "Sesión de lectura interactiva en pantalla gigante con audiolibros e ilustraciones animadas."
  },
  {
    id: "semilla-evento-4",
    titulo: "Club de Pequeños Lectores",
    fecha: obtenerFechaRelativa(5),
    hora: "11:00",
    lugar: "Biblioteca",
    participantes: 12,
    tipo: "Taller",
    descripcion: "Reunión semanal para compartir impresiones de lecturas y recomendaciones entre compañeros."
  }
];

const LOCAL_STORAGE_KEY_EVENTOS = "biblioteca_eventos";

const obtenerEventosLocales = () => {
  if (typeof localStorage === "undefined") return EVENTOS_SEMILLA;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_EVENTOS);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY_EVENTOS, JSON.stringify(EVENTOS_SEMILLA));
      return EVENTOS_SEMILLA;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : EVENTOS_SEMILLA;
  } catch {
    return EVENTOS_SEMILLA;
  }
};

const guardarEventosLocales = (eventos) => {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_EVENTOS, JSON.stringify(eventos));
  } catch (err) {
    console.error("Error al guardar eventos en localStorage:", err);
  }
};

let cacheUbicaciones = null;
let cacheTipos = null;

// Helper para verificar y poblar tablas de búsqueda (lookups) con caché en memoria
async function asegurarTablasAuxiliares() {
  if (cacheUbicaciones && cacheTipos) {
    return {
      ubicaciones: cacheUbicaciones,
      tipos: cacheTipos
    };
  }

  // 1. Ubicaciones (Salas)
  let { data: ubicaciones } = await supabase.from("locations").select("*");
  if (!ubicaciones || ubicaciones.length === 0) {
    const defaultLocs = [
      { id: 1, name: "Entrada" },
      { id: 2, name: "Patio Central" },
      { id: 3, name: "Aulas 1-2" },
      { id: 4, name: "Aulas 3-4" },
      { id: 5, name: "Biblioteca" },
      { id: 6, name: "Cafetería" }
    ];
    try {
      const { data: insertados } = await supabase.from("locations").insert(defaultLocs).select();
      if (insertados) ubicaciones = insertados;
    } catch {
      ubicaciones = defaultLocs;
    }
    if (!ubicaciones) ubicaciones = defaultLocs;
  }

  // 2. Tipos de actividades
  let { data: tipos } = await supabase.from("activity_types").select("*");
  if (!tipos || tipos.length === 0) {
    const defaultTypes = [
      { id: 1, name: "Lectura" },
      { id: 2, name: "Taller" },
      { id: 3, name: "Evento" }
    ];
    try {
      const { data: insertados } = await supabase.from("activity_types").insert(defaultTypes).select();
      if (insertados) tipos = insertados;
    } catch {
      tipos = defaultTypes;
    }
    if (!tipos) tipos = defaultTypes;
  }

  cacheUbicaciones = ubicaciones || [];
  cacheTipos = tipos || [];

  return {
    ubicaciones: cacheUbicaciones,
    tipos: cacheTipos
  };
}

// Convertir un registro de la BD al formato plano usado en el frontend
function mapearEventoFrontend(e, ubicaciones, tipos) {
  const loc = ubicaciones.find(l => l.id === e.location_id);
  const type = tipos.find(t => t.id === e.activity_type_id);
  
  return {
    id: String(e.id),
    titulo: e.title,
    fecha: e.activity_date,
    hora: e.activity_time ? e.activity_time.slice(0, 5) : "", // Formatear a HH:MM
    lugar: loc ? loc.name : (e.location || "Biblioteca"),
    participantes: e.participants || 0,
    tipo: type ? type.name : (e.activity_type || "Lectura"),
    descripcion: e.description || ""
  };
}

export const obtenerEventos = async () => {
  try {
    const { ubicaciones, tipos } = await asegurarTablasAuxiliares();

    let { data: actividades, error } = await supabase.from("activities").select("*");

    if (error || !actividades || actividades.length === 0) {
      return obtenerEventosLocales();
    }

    const mapeados = actividades.map(e => mapearEventoFrontend(e, ubicaciones, tipos));
    guardarEventosLocales(mapeados);
    return mapeados;
  } catch (err) {
    console.warn("Modo local activo para actividades (BD inaccesible):", err?.message || err);
    return obtenerEventosLocales();
  }
};

export const crearEvento = async (evento) => {
  const eventosActuales = obtenerEventosLocales();
  const nuevoEventoLocal = {
    id: `local-${Date.now()}`,
    titulo: evento.titulo,
    fecha: evento.fecha,
    hora: evento.hora || evento.horario || "10:00",
    lugar: evento.lugar || "Biblioteca",
    participantes: parseInt(evento.participantes) || 0,
    tipo: evento.tipo || "Lectura",
    descripcion: evento.descripcion || ""
  };

  try {
    const { ubicaciones, tipos } = await asegurarTablasAuxiliares();

    let loc = ubicaciones.find(l => l.name.toLowerCase() === (evento.lugar || "Biblioteca").toLowerCase());
    let type = tipos.find(t => t.name.toLowerCase() === (evento.tipo || "Lectura").toLowerCase());

    if (loc && type) {
      const nuevoEventoDb = {
        title: evento.titulo,
        description: evento.descripcion || "",
        location_id: loc.id,
        participants: parseInt(evento.participantes) || 0,
        activity_type_id: type.id,
        activity_date: evento.fecha,
        activity_time: evento.hora || evento.horario
      };

      const { data, error } = await supabase.from("activities").insert(nuevoEventoDb).select().single();

      if (!error && data) {
        const eventoCreado = mapearEventoFrontend(data, ubicaciones, tipos);
        const listaActualizada = [eventoCreado, ...eventosActuales];
        guardarEventosLocales(listaActualizada);
        return {
          ok: true,
          mensaje: "Evento creado correctamente",
          evento: eventoCreado
        };
      }
    }
  } catch (err) {
    console.warn("Guardando evento localmente debido a error en BD:", err?.message || err);
  }

  // Respaldo local
  const listaActualizada = [nuevoEventoLocal, ...eventosActuales];
  guardarEventosLocales(listaActualizada);
  return {
    ok: true,
    mensaje: "Evento creado correctamente (guardado local)",
    evento: nuevoEventoLocal
  };
};

export const actualizarEvento = async (eventoEditado) => {
  try {
    const { ubicaciones, tipos } = await asegurarTablasAuxiliares();

    let loc = ubicaciones.find(l => l.name.toLowerCase() === (eventoEditado.lugar || "").toLowerCase());
    let type = tipos.find(t => t.name.toLowerCase() === (eventoEditado.tipo || "").toLowerCase());

    const eventoActualizadoDb = {
      title: eventoEditado.titulo,
      description: eventoEditado.descripcion || "",
      location_id: loc ? loc.id : 1,
      participants: parseInt(eventoEditado.participantes) || 0,
      activity_type_id: type ? type.id : 1,
      activity_date: eventoEditado.fecha,
      activity_time: eventoEditado.hora || eventoEditado.horario || "10:00"
    };

    const idNum = Number(eventoEditado.id);
    if (!isNaN(idNum) && idNum > 0) {
      const { error } = await supabase.from("activities").update(eventoActualizadoDb).eq("id", idNum);
      if (error) console.error("Error al actualizar evento en Supabase:", error);
    }
  } catch (err) {
    console.warn("Actualizado evento en modo local:", err?.message || err);
  }

  const eventosActuales = obtenerEventosLocales();
  const actualizados = eventosActuales.map(e => String(e.id) === String(eventoEditado.id) ? { ...e, ...eventoEditado } : e);
  guardarEventosLocales(actualizados);

  return await obtenerEventos();
};

export const eliminarEvento = async (id) => {
  try {
    const idNum = Number(id);
    if (!isNaN(idNum) && idNum > 0) {
      const { error } = await supabase.from("activities").delete().eq("id", idNum);
      if (error) console.error("Error al eliminar evento en Supabase:", error);
    }
  } catch (err) {
    console.warn("Eliminado evento en modo local:", err?.message || err);
  }

  const eventosActuales = obtenerEventosLocales();
  const filtrados = eventosActuales.filter(e => String(e.id) !== String(id));
  guardarEventosLocales(filtrados);

  return await obtenerEventos();
};

export const obtenerUbicaciones = async () => {
  try {
    const { ubicaciones } = await asegurarTablasAuxiliares();
    return ubicaciones.map(u => u.name);
  } catch {
    return ["Entrada", "Patio Central", "Aulas 1-2", "Aulas 3-4", "Biblioteca", "Cafetería"];
  }
};

export const obtenerTiposActividad = async () => {
  try {
    const { tipos } = await asegurarTablasAuxiliares();
    return tipos.map(t => t.name);
  } catch {
    return ["Lectura", "Taller", "Evento"];
  }
};