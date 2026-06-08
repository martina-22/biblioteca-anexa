export const obtenerEventos = () => {
  return JSON.parse(localStorage.getItem("eventos")) || [];
};

export const crearEvento = (evento) => {
  const eventos = obtenerEventos();

  const existeEvento = eventos.find(
    (e) =>
      e.titulo.trim().toLowerCase() === evento.titulo.trim().toLowerCase() &&
      e.fecha.trim().toLowerCase() === evento.fecha.trim().toLowerCase()
  );

  if (existeEvento) {
    return {
      ok: false,
      mensaje: "Ya existe un evento con ese título y fecha"
    };
  }

  const nuevoEvento = {
    id: crypto.randomUUID(),
    titulo: evento.titulo,
    fecha: evento.fecha,
    hora: evento.horario,
    lugar: evento.lugar,
    participantes: evento.participantes,
    tipo: evento.tipo
  };

  eventos.push(nuevoEvento);

  localStorage.setItem("eventos", JSON.stringify(eventos));

  return {
    ok: true,
    mensaje: "Evento creado correctamente",
    evento: nuevoEvento
  };
};
export const actualizarEvento = (eventoEditado) => {
  const eventos = obtenerEventos();

  const eventosActualizados = eventos.map((evento) =>
    evento.id === eventoEditado.id ? eventoEditado : evento
  );

  localStorage.setItem("eventos", JSON.stringify(eventosActualizados));

  return eventosActualizados;
};
export const eliminarEvento = (id) => {
  const eventos = obtenerEventos().filter(
    (evento) => evento.id !== id
  );

  localStorage.setItem(
    "eventos",
    JSON.stringify(eventos)
  );

  return eventos;
};