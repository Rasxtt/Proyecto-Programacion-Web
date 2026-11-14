// HU6 - Tablón del club. Funciones de apoyo; los anuncios y comentarios vienen de la API (ver TablonContext).

export const PRIORIDADES = {
  alta: 'Prioridad alta',
  media: 'Prioridad media',
  informativo: 'Informativo'
};

export const VISIBILIDADES = {
  miembros: 'Solo miembros',
  publica: 'Pública en la ficha del club'
};

// "2026-09-03T14:20" -> "03/09/2026"
export function fechaCorta(fecha) {
  const [dia] = fecha.split('T');
  return dia.split('-').reverse().join('/');
}

// "2026-09-03T14:20" -> "03/09/2026 · 14:20"
export function fechaConHora(fecha) {
  return `${fechaCorta(fecha)} · ${fecha.split('T')[1]}`;
}

// Para los comentarios: "hace 25 minutos", "hace 2 horas" o la fecha si pasó más de un día.
export function tiempoRelativo(fecha) {
  const minutos = Math.floor((Date.now() - new Date(fecha).getTime()) / 60000);
  if (minutos < 1) return 'hace un momento';
  if (minutos < 60) return minutos === 1 ? 'hace 1 minuto' : `hace ${minutos} minutos`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return horas === 1 ? 'hace 1 hora' : `hace ${horas} horas`;
  return fechaConHora(fecha);
}

// Fijados primero; dentro de cada grupo, del más reciente al más antiguo.
export function ordenarAnuncios(anuncios) {
  return [...anuncios].sort((a, b) => {
    if (a.fijado !== b.fijado) return a.fijado ? -1 : 1;
    return b.fecha.localeCompare(a.fecha);
  });
}

export function validarAnuncio(anuncio) {
  const errores = {};
  if (!anuncio.titulo.trim()) errores.titulo = 'El título es obligatorio.';
  else if (anuncio.titulo.trim().length > 100) errores.titulo = 'El título no puede pasar de 100 caracteres.';
  if (!anuncio.contenido.trim()) errores.contenido = 'El contenido es obligatorio.';
  else if (anuncio.contenido.trim().length < 10) errores.contenido = 'El contenido debe tener al menos 10 caracteres.';
  return errores;
}
