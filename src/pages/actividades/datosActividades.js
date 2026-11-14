// Funciones de apoyo de las actividades. Los clubes y las actividades ahora vienen de la API (ver ActividadesContext).
export const descripcionArduino = 'Sesión práctica de tres horas: armado del circuito, entradas analógicas y programación del microcontrolador. Se presta el kit de trabajo; trae tu laptop con el IDE instalado. No se requiere experiencia previa en electrónica.';

export const categoriasActividades = ['Todas', 'Cultura', 'Deportes', 'Tecnología', 'Social', 'Académico', 'Arte'];
export const tiposActividades = ['Taller', 'Charla', 'Competencia', 'Torneo', 'Salida', 'Ensayo', 'Debate', 'Visita', 'Feria'];

export function fechaActividad(fecha) {
  return fecha ? fecha.split('-').reverse().join('/') : 'Por definir';
}

export function fechaHoy() {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}

export function normalizarActividad(texto = '') {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function validarActividad(actividad, publicar = true) {
  const errores = {};
  if (!actividad.titulo.trim()) errores.titulo = 'El título es obligatorio.';
  if (!publicar) return errores;
  if (!actividad.descripcion.trim()) errores.descripcion = 'La descripción es obligatoria.';
  if (!actividad.fecha) errores.fecha = 'Selecciona una fecha.';
  else if (actividad.fecha < fechaHoy()) errores.fecha = 'La fecha no puede ser anterior a hoy.';
  if (!actividad.hora) errores.hora = 'Indica la hora de inicio.';
  if (!actividad.horaFin || actividad.horaFin <= actividad.hora) errores.horaFin = 'La hora de fin debe ser posterior al inicio.';
  if (!actividad.lugar.trim()) errores.lugar = 'El lugar es obligatorio.';
  if (!Number.isInteger(Number(actividad.cupo)) || Number(actividad.cupo) < 1) errores.cupo = 'El cupo debe ser al menos 1 y un número entero.';
  else if (Number(actividad.cupo) < actividad.inscritos) errores.cupo = 'El cupo no puede ser menor que la cantidad de inscritos.';
  return errores;
}
