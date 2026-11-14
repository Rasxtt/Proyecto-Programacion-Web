// admin/services/registrations_services.js
// Reglas de la HU-5: inscripciones, lista de espera y registro de asistencia.
import registrationRepository, {
  INSCRIPCION_CONFIRMADA, INSCRIPCION_ESPERA, INSCRIPCION_CANCELADA
} from '../repositories/registrations_repositories.js';
import activityRepository, { ESTADO_PUBLICADA } from '../repositories/activities_repositories.js';
import membershipRepository, { SOLICITUD_PENDIENTE } from '../repositories/memberships_repositories.js';
import { verificarDirectiva } from './clubs_services.js';
import { fechaCorta } from './memberships_services.js';
import { ErrorApi } from '../../configs/helpers.js';

const ESTADOS = { 1: 'Confirmada', 2: 'Lista de espera', 3: 'Cancelada' };
const UN_DIA = 24 * 60 * 60 * 1000;

// Fecha y hora de inicio de la actividad (hora de Perú)
function inicioActividad(actividad) {
  return new Date(`${actividad.activity_date}T${actividad.start_time || '00:00:00'}-05:00`);
}

/**
 * Vuelve a numerar la lista de espera (1, 2, 3...) después de un cambio
 */
async function renumerarEspera(activityId, transaction) {
  const espera = await registrationRepository.findWaitlist(activityId, { transaction });
  for (let i = 0; i < espera.length; i += 1) {
    if (espera[i].waitlist_position !== i + 1) {
      await registrationRepository.update(espera[i], { waitlist_position: i + 1 }, { transaction });
    }
  }
}

/**
 * Inscripciones, membresías y solicitudes pendientes del estudiante (vistas 5.1 y 5.2)
 */
export const fetchMyData = async (userId) => {
  const inscripciones = await registrationRepository.findByUser(userId);
  const membresias = await membershipRepository.findActiveByUser(userId);
  const solicitudes = await membershipRepository.findOpenRequestsByUser(userId);
  return {
    inscripciones: inscripciones.map((inscripcion) => ({
      id: inscripcion.id,
      actividadId: String(inscripcion.activity_id),
      estado: ESTADOS[inscripcion.registration_status_id],
      posicion: inscripcion.waitlist_position,
      fechaInscripcion: inscripcion.registered_at,
      fechaCancelacion: inscripcion.cancelled_at,
      asistencia: inscripcion.attendance ? (inscripcion.attendance.attended ? 'Asistió' : 'No asistió') : null
    })),
    membresias: membresias.map((membresia) => membresia.club.slug),
    solicitudes: solicitudes
      .filter((solicitud) => solicitud.request_status_id === SOLICITUD_PENDIENTE)
      .map((solicitud) => ({
        id: solicitud.id, clubId: solicitud.club.slug, clubNombre: solicitud.club.name,
        mensaje: solicitud.message || '', fecha: solicitud.requested_at
      }))
  };
};

/**
 * Inscribirse. Si no hay cupo (o ya hay gente esperando) se entra a la lista de espera.
 * modalidadEsperada: lo que vio el estudiante en pantalla; si cambió, se le avisa.
 */
export const register = async (userId, activityId, modalidadEsperada) => {
  const actividad = await activityRepository.findById(activityId);
  if (!actividad || actividad.activity_status_id !== ESTADO_PUBLICADA) {
    throw new ErrorApi(400, 'Esta actividad no está publicada y no admite inscripciones.');
  }
  if (inicioActividad(actividad) <= new Date()) throw new ErrorApi(400, 'La actividad ya comenzó. No puedes inscribirte.');

  const previa = await registrationRepository.findByUserAndActivity(userId, actividad.id);
  if (previa && previa.registration_status_id !== INSCRIPCION_CANCELADA) {
    throw new ErrorApi(400, 'Ya tienes una inscripción activa en esta actividad.');
  }
  if (!actividad.open_to_non_members && !(await membershipRepository.isActiveMember(userId, actividad.club_id))) {
    throw new ErrorApi(403, 'Esta actividad está reservada para miembros del club.');
  }

  return await registrationRepository.transaction(async (transaction) => {
    const confirmados = await registrationRepository.countConfirmed(actividad.id);
    const espera = await registrationRepository.findWaitlist(actividad.id, { transaction });
    const hayCupo = confirmados < actividad.capacity && espera.length === 0;
    const estado = hayCupo ? INSCRIPCION_CONFIRMADA : INSCRIPCION_ESPERA;
    if (modalidadEsperada && modalidadEsperada !== ESTADOS[estado]) {
      throw new ErrorApi(409, 'La disponibilidad cambió. Revisa el estado y confirma nuevamente.');
    }

    const datos = {
      registration_status_id: estado,
      waitlist_position: hayCupo ? null : espera.length + 1,
      registered_at: new Date(),
      cancelled_at: null
    };
    // Si antes se había cancelado, se reutiliza el registro (hay un UNIQUE por usuario y actividad)
    const inscripcion = previa
      ? await registrationRepository.update(previa, datos, { transaction })
      : await registrationRepository.create({ ...datos, user_id: userId, activity_id: actividad.id }, { transaction });
    return { id: inscripcion.id, estado: ESTADOS[estado], posicion: inscripcion.waitlist_position };
  });
};

/**
 * Cancelar la inscripción hasta 24 horas antes. Si se libera un cupo,
 * pasa a confirmada la primera persona elegible de la lista de espera.
 */
export const cancel = async (userId, registrationId) => {
  const inscripcion = await registrationRepository.findById(registrationId);
  if (!inscripcion || inscripcion.user_id !== userId || inscripcion.registration_status_id === INSCRIPCION_CANCELADA) {
    throw new ErrorApi(404, 'Inscripción no encontrada.');
  }
  const actividad = await activityRepository.findById(inscripcion.activity_id);
  if (actividad.activity_status_id !== ESTADO_PUBLICADA) throw new ErrorApi(400, 'Esta actividad está cerrada o cancelada.');
  if (inicioActividad(actividad) - new Date() < UN_DIA) {
    throw new ErrorApi(400, 'Solo puedes cancelar hasta 24 horas antes de la actividad.');
  }

  const estabaConfirmada = inscripcion.registration_status_id === INSCRIPCION_CONFIRMADA;
  await registrationRepository.transaction(async (transaction) => {
    await registrationRepository.update(inscripcion, {
      registration_status_id: INSCRIPCION_CANCELADA, cancelled_at: new Date(), waitlist_position: null
    }, { transaction });

    if (estabaConfirmada) {
      const espera = await registrationRepository.findWaitlist(actividad.id, { transaction });
      for (const candidato of espera) {
        const elegible = actividad.open_to_non_members || await membershipRepository.isActiveMember(candidato.user_id, actividad.club_id);
        if (elegible) {
          await registrationRepository.update(candidato, { registration_status_id: INSCRIPCION_CONFIRMADA, waitlist_position: null }, { transaction });
          break;
        }
      }
    }
    await renumerarEspera(actividad.id, transaction);
  });

  return estabaConfirmada
    ? 'Tu inscripción fue cancelada. El cupo se asignó a la primera persona elegible en espera, si la había.'
    : 'Saliste de la lista de espera. Las posiciones se actualizaron.';
};

// ---------------- Directiva ----------------

async function actividadDeLaDirectiva(userId, activityId) {
  const actividad = await activityRepository.findById(activityId);
  if (!actividad) throw new ErrorApi(404, 'Actividad no encontrada');
  await verificarDirectiva(userId, { id: actividad.club_id });
  return actividad;
}

function nombre(usuario) {
  return `${usuario.first_names} ${usuario.last_names}`;
}

/**
 * Inscritos y lista de espera de la actividad (vista 5.3)
 */
export const fetchRegistrants = async (userId, activityId) => {
  await actividadDeLaDirectiva(userId, activityId);
  const inscritos = await registrationRepository.findByActivity(activityId);
  const fila = (inscripcion) => ({
    id: inscripcion.id,
    nombre: nombre(inscripcion.user),
    carrera: inscripcion.user.career ? inscripcion.user.career.name : 'Sin carrera',
    fecha: fechaCorta(inscripcion.registered_at),
    posicion: inscripcion.waitlist_position
  });
  return {
    confirmados: inscritos.filter((item) => item.registration_status_id === INSCRIPCION_CONFIRMADA).map(fila),
    espera: inscritos.filter((item) => item.registration_status_id === INSCRIPCION_ESPERA).map(fila)
  };
};

/**
 * Registro de asistencia de la actividad (vista 5.4)
 */
export const fetchAttendance = async (userId, activityId) => {
  const actividad = await actividadDeLaDirectiva(userId, activityId);
  const inscritos = await registrationRepository.findByActivity(activityId);
  const hoja = await registrationRepository.findSheet(activityId);
  const registros = [];
  for (const inscripcion of inscritos.filter((item) => item.registration_status_id === INSCRIPCION_CONFIRMADA)) {
    let estado = 'sinMarcar';
    if (inscripcion.attendance) estado = inscripcion.attendance.attended ? 'asistio' : 'noAsistio';
    registros.push({
      id: inscripcion.id,
      nombre: nombre(inscripcion.user),
      carrera: inscripcion.user.career ? inscripcion.user.career.name : 'Sin carrera',
      miembro: await membershipRepository.isActiveMember(inscripcion.user.id, actividad.club_id),
      estado
    });
  }
  return {
    registros,
    cerrado: Boolean(hoja && hoja.closed_at),
    fechaCierre: hoja && hoja.closed_at ? fechaCorta(hoja.closed_at) : '',
    cerradoPor: hoja && hoja.closer ? nombre(hoja.closer) : ''
  };
};

/**
 * Guardar las marcas de asistencia (individual o en lote)
 */
export const saveAttendance = async (userId, activityId, registros = []) => {
  await actividadDeLaDirectiva(userId, activityId);
  const hoja = await registrationRepository.findSheet(activityId);
  if (hoja && hoja.closed_at) throw new ErrorApi(400, 'El registro de asistencia está cerrado y ya no se puede modificar.');

  const inscritos = await registrationRepository.findByActivity(activityId);
  const confirmados = inscritos.filter((item) => item.registration_status_id === INSCRIPCION_CONFIRMADA).map((item) => item.id);

  await registrationRepository.transaction(async (transaction) => {
    if (!hoja) await registrationRepository.createSheet(activityId, { transaction });
    for (const registro of registros) {
      if (!confirmados.includes(Number(registro.id))) throw new ErrorApi(400, 'Solo se registra la asistencia de inscritos confirmados.');
      if (registro.estado === 'sinMarcar') await registrationRepository.deleteAttendance(registro.id, { transaction });
      else await registrationRepository.saveAttendance(registro.id, registro.estado === 'asistio', userId, { transaction });
    }
  });
  return await fetchAttendance(userId, activityId);
};

/**
 * Cerrar el registro: los que quedaron sin marcar cuentan como inasistencia
 */
export const closeAttendance = async (userId, activityId) => {
  const datos = await fetchAttendance(userId, activityId);
  if (datos.cerrado) throw new ErrorApi(400, 'El registro de asistencia ya está cerrado.');

  await registrationRepository.transaction(async (transaction) => {
    let hoja = await registrationRepository.findSheet(activityId);
    if (!hoja) hoja = await registrationRepository.createSheet(activityId, { transaction });
    for (const registro of datos.registros.filter((item) => item.estado === 'sinMarcar')) {
      await registrationRepository.saveAttendance(registro.id, false, userId, { transaction });
    }
    await hoja.update({ closed_at: new Date(), closed_by: userId }, { transaction });
  });
  return await fetchAttendance(userId, activityId);
};
