// Servicio de Accesibilidad para Reconocimiento de Voz y Utilidades Accesibles

// 1. Reconocimiento de Voz para Búsqueda (Speech Recognition)
export const obtenerReconocedorVoz = (onResult, onError, onEnd) => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    return null;
  }
  
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.lang = "es-AR";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (onResult) onResult(transcript);
  };
  
  recognition.onerror = (event) => {
    if (onError) onError(event.error);
  };
  
  recognition.onend = () => {
    if (onEnd) onEnd();
  };
  
  return recognition;
};

// Stubs seguros para compatibilidad sin síntesis forzada
export const speakText = () => {};
export const stopSpeaking = () => {};

// 2. Formateo Fonético Accesible de Fechas para Lectores de Pantalla (Narrador de Windows / NVDA)
export const formatearFechaAccesible = (fechaStr) => {
  if (!fechaStr) return "";
  try {
    const partes = fechaStr.split("-").map(Number);
    if (partes.length !== 3) return fechaStr;
    const [year, month, day] = partes;
    const fecha = new Date(year, month - 1, day);

    if (isNaN(fecha.getTime())) return fechaStr;

    const diasSemana = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    const meses = [
      "enero", "febrero", "marzo", "abril", "mayo", "junio",
      "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];

    const diaNombre = diasSemana[fecha.getDay()];
    const mesNombre = meses[month - 1];

    const ahora = new Date();
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const fechaSinHora = new Date(year, month - 1, day);
    const diffDias = Math.round((fechaSinHora - hoy) / (1000 * 60 * 60 * 24));

    if (diffDias === 0) {
      return `hoy, ${diaNombre} ${day} de ${mesNombre}`;
    }
    if (diffDias === 1) {
      return `mañana, ${diaNombre} ${day} de ${mesNombre}`;
    }

    return `${diaNombre} ${day} de ${mesNombre} de ${year}`;
  } catch {
    return fechaStr;
  }
};

// 3. Formateo Fonético Accesible de Horas para Lectores de Pantalla
export const formatearHoraAccesible = (horaStr) => {
  if (!horaStr) return "";
  try {
    const partes = horaStr.split(":");
    if (partes.length < 2) return `${horaStr} horas`;

    const horas = parseInt(partes[0], 10);
    const minutos = parseInt(partes[1], 10);

    if (isNaN(horas) || isNaN(minutos)) return `${horaStr} horas`;

    let periodo = "de la mañana";
    if (horas === 12) periodo = "del mediodía";
    else if (horas >= 13 && horas < 20) periodo = "de la tarde";
    else if (horas >= 20 || horas < 6) periodo = "de la noche";

    let hora12 = horas % 12;
    if (hora12 === 0) hora12 = 12;

    const articulo = hora12 === 1 ? "a la" : "a las";

    if (minutos === 0) {
      if (horas === 12) return "a las 12 del mediodía";
      if (horas === 0) return "a las 12 de la noche";
      return `${articulo} ${hora12} en punto ${periodo}`;
    }

    if (minutos === 30) {
      return `${articulo} ${hora12} y media ${periodo}`;
    }

    if (minutos === 15) {
      return `${articulo} ${hora12} y cuarto ${periodo}`;
    }

    if (minutos === 45) {
      return `${articulo} ${hora12} y 45 minutos ${periodo}`;
    }

    return `${articulo} ${hora12} horas y ${minutos} minutos ${periodo}`;
  } catch {
    return `${horaStr} horas`;
  }
};

// 4. Formateo Visual estándar en español
export const formatearFechaVisual = (fechaStr) => {
  if (!fechaStr) return "";
  try {
    const partes = fechaStr.split("-").map(Number);
    if (partes.length !== 3) return fechaStr;
    const [year, month, day] = partes;
    const fecha = new Date(year, month - 1, day);
    return fecha.toLocaleDateString("es-AR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  } catch {
    return fechaStr;
  }
};
