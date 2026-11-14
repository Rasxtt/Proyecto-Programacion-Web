// h5 - datos compartidos de las vistas 5.1 y 5.2. Ahora vienen de la API (base de datos).
// Las pantallas de la HU5 son componentes de clase, por eso no usan hooks ni Context:
// este archivo guarda los datos en memoria y avisa a los componentes cuando cambian.
import axios from 'axios';

const oyentes = new Set();
let memoria = { cargado: false, actividades: [], clubes: {}, inscripciones: [], membresias: [], solicitudes: [] };
let cargando = null;

function avisar() {
  oyentes.forEach((avisarComponente) => avisarComponente());
}

/**
 * Pide a la API las actividades, los clubes y las inscripciones del estudiante
 */
export async function cargarH5() {
  const [clubes, actividades] = await Promise.all([axios.get('/api/v1/clubs'), axios.get('/api/v1/activities')]);
  let propios = { inscripciones: [], membresias: [], solicitudes: [] };
  try {
    propios = (await axios.get('/api/v1/registrations/me')).data.data;
  } catch {
    // Visitante sin sesión: no tiene inscripciones
  }
  const mapaClubes = {};
  clubes.data.data.forEach((club) => { mapaClubes[club.slug] = club; });
  memoria = { cargado: true, actividades: actividades.data.data, clubes: mapaClubes, ...propios };
  avisar();
}

export function datosH5() {
  // La primera vez que una vista pide los datos, se cargan desde la API
  if (!memoria.cargado && !cargando) {
    cargando = cargarH5().catch((error) => console.error(error)).finally(() => { cargando = null; });
  }
  return memoria;
}

export function escucharH5(avisarComponente) { oyentes.add(avisarComponente); return () => oyentes.delete(avisarComponente); }
export function actividadH5(id) { return datosH5().actividades.find((a) => a.id === String(id)); }
export function clubH5(id) { return datosH5().clubes[id] || { nombre: 'Club universitario' }; }
export function fechaH5(fecha) {
  if (!fecha) return 'Por definir';
  const d = new Date(fecha.length === 10 ? `${fecha}T12:00:00` : fecha);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
export function inicioH5(a) { return new Date(`${a.fecha}T${a.hora || '00:00'}:00-05:00`).getTime(); }
export function esHistoricaH5(a, i) { return i.estado === 'Cancelada' || a.estado === 'Cancelada' || a.estado === 'Cerrada' || inicioH5(a) <= Date.now(); }
export function inscripcionH5(id) { return datosH5().inscripciones.find((i) => i.actividadId === String(id) && i.estado !== 'Cancelada'); }
export function cuposH5(a) {
  const actual = actividadH5(a.id) || a;
  return { inscritos: actual.inscritos, espera: actual.espera, disponibles: Math.max(0, Number(actual.cupo) - actual.inscritos) };
}
export function posicionH5(i) { return i.posicion || 0; }
export function miembroH5(clubId) { return datosH5().membresias.includes(clubId); }
export function solicitudH5(clubId) { return datosH5().solicitudes.find((s) => s.clubId === clubId); }

// Validación previa en pantalla; el servidor vuelve a validar todo al inscribir
export function validarInscripcionH5(a) {
  if (!a || a.estado !== 'Publicada') return 'Esta actividad no está publicada y no admite inscripciones.';
  if (inicioH5(a) <= Date.now()) return 'La actividad ya comenzó. No puedes inscribirte.';
  if (inscripcionH5(a.id)) return 'Ya tienes una inscripción activa en esta actividad.';
  if (!a.admiteNoMiembros && !miembroH5(a.clubId)) return 'Esta actividad está reservada para miembros del club.';
  return '';
}

function errorDeApi(error, generico) {
  return { error: error.response?.data?.message || generico };
}

/**
 * Inscribirse (o entrar a la lista de espera). Devuelve { inscripcion } o { error }.
 */
export async function inscribirH5(id, modalidadEsperada) {
  try {
    const respuesta = await axios.post(`/api/v1/activities/${id}/registrations`, { modalidad: modalidadEsperada });
    await cargarH5();
    return { inscripcion: respuesta.data.data };
  } catch (error) {
    return errorDeApi(error, 'No se pudo completar la inscripción.');
  }
}

export function motivoNoCancelarH5(i) {
  const a = actividadH5(i?.actividadId);
  if (!i || !a || i.estado === 'Cancelada') return 'Esta inscripción ya no está activa.';
  if (a.estado !== 'Publicada') return 'Esta actividad está cerrada o cancelada.';
  if (inicioH5(a) - Date.now() < 24 * 60 * 60 * 1000) return 'Solo puedes cancelar hasta 24 horas antes de la actividad.';
  return '';
}

/**
 * Cancelar una inscripción. Devuelve { mensaje } o { error }.
 */
export async function cancelarH5(id) {
  try {
    const respuesta = await axios.put(`/api/v1/registrations/${id}/cancel`);
    await cargarH5();
    return { mensaje: respuesta.data.message };
  } catch (error) {
    return errorDeApi(error, 'No se pudo cancelar la inscripción.');
  }
}

/**
 * Solicitar ingreso a un club desde una actividad exclusiva. Devuelve { ok } o { error }.
 */
export async function solicitarClubH5(clubId, mensaje) {
  try {
    await axios.post(`/api/v1/clubs/${clubId}/requests`, { mensaje });
    await cargarH5();
    return { ok: true };
  } catch (error) {
    return errorDeApi(error, 'No se pudo enviar la solicitud.');
  }
}
