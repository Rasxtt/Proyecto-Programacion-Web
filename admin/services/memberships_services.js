// admin/services/memberships_services.js
// Reglas de la HU-3: solicitudes de ingreso, "Mis clubes" y miembros del club.
import membershipRepository, {
  MEMBRESIA_ACTIVA, MEMBRESIA_RETIRADA, MEMBRESIA_REMOVIDA, ROL_MIEMBRO,
  SOLICITUD_PENDIENTE, SOLICITUD_APROBADA, SOLICITUD_RECHAZADA, SOLICITUD_RETIRADA
} from '../repositories/memberships_repositories.js';
import clubRepository from '../repositories/clubs_repositories.js';
import catalogRepository from '../repositories/catalogs_repositories.js';
import { verificarDirectiva, claveTexto, inicialesClub } from './clubs_services.js';
import { ErrorApi } from '../../configs/helpers.js';

const CARGOS_UNICOS = ['Presidencia', 'Vicepresidencia'];

// Date -> "02/09/2026"
export function fechaCorta(fecha) {
  const d = new Date(fecha);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

// Date -> "2026-09-02"
function fechaISO(fecha) {
  const d = new Date(fecha);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function datosClub(club) {
  return {
    slug: club.slug,
    nombre: club.name,
    iniciales: inicialesClub(club.name),
    categoria: club.category.name,
    color: claveTexto(club.category.name)
  };
}

/**
 * "Mis clubes": membresías activas + solicitudes pendientes y rechazadas
 */
export const fetchMyClubs = async (userId) => {
  const membresias = await membershipRepository.findActiveByUser(userId);
  const solicitudes = await membershipRepository.findOpenRequestsByUser(userId);
  return [
    ...membresias.map((membresia) => ({
      id: `m${membresia.id}`,
      tipo: 'membresia',
      registroId: membresia.id,
      ...datosClub(membresia.club),
      estado: 'aprobada',
      fecha: `Ingreso ${fechaCorta(membresia.joined_at)}`,
      fechaIngreso: fechaCorta(membresia.joined_at),
      rol: membresia.member_role.name,
      esDirectiva: membresia.member_role.is_board
    })),
    ...solicitudes.map((solicitud) => ({
      id: `s${solicitud.id}`,
      tipo: 'solicitud',
      registroId: solicitud.id,
      ...datosClub(solicitud.club),
      estado: solicitud.request_status_id === SOLICITUD_PENDIENTE ? 'pendiente' : 'rechazada',
      fecha: `Ingreso solicitado ${fechaCorta(solicitud.requested_at)}`,
      rol: 'Sin rol asignado',
      mensaje: solicitud.message || '',
      motivo: solicitud.rejection_reason || ''
    }))
  ];
};

/**
 * Retiro voluntario de un club (la membresía queda como "Retirada")
 */
export const leaveClub = async (userId, membershipId) => {
  const membresia = await membershipRepository.findById(membershipId);
  if (!membresia || membresia.user_id !== userId || membresia.membership_status_id !== MEMBRESIA_ACTIVA) {
    throw new ErrorApi(404, 'Membresía no encontrada');
  }
  await membershipRepository.update(membresia, { membership_status_id: MEMBRESIA_RETIRADA, left_at: new Date() });
  return true;
};

/**
 * Solicitar ingreso a un club. Si el club tiene ingreso abierto, se entra de inmediato.
 */
export const requestMembership = async (userId, slug, mensaje = '') => {
  const club = await clubRepository.findBySlugSimple(slug);
  if (!club) throw new ErrorApi(404, 'Club no encontrado');
  if (club.club_status_id !== 1) throw new ErrorApi(400, 'Este club no está recibiendo nuevos miembros.');
  if (await membershipRepository.isActiveMember(userId, club.id)) throw new ErrorApi(400, 'Ya perteneces a este club.');
  if (await membershipRepository.findPendingRequest(userId, club.id)) throw new ErrorApi(400, 'Ya tienes una solicitud pendiente para este club.');
  if (mensaje.trim().length > 300) throw new ErrorApi(400, 'El mensaje admite hasta 300 caracteres.');

  const ingresoAbierto = club.admission_type_id === 1;
  await membershipRepository.transaction(async (transaction) => {
    await membershipRepository.createRequest({
      user_id: userId,
      club_id: club.id,
      message: mensaje.trim() || null,
      request_status_id: ingresoAbierto ? SOLICITUD_APROBADA : SOLICITUD_PENDIENTE,
      resolved_at: ingresoAbierto ? new Date() : null
    }, { transaction });
    if (ingresoAbierto) {
      await membershipRepository.create({
        user_id: userId, club_id: club.id, member_role_id: ROL_MIEMBRO, membership_status_id: MEMBRESIA_ACTIVA
      }, { transaction });
    }
  });
  return { estado: ingresoAbierto ? 'aprobada' : 'pendiente' };
};

/**
 * El estudiante retira su propia solicitud pendiente
 */
export const withdrawRequest = async (userId, requestId) => {
  const solicitud = await membershipRepository.findRequestById(requestId);
  if (!solicitud || solicitud.user_id !== userId || solicitud.request_status_id === SOLICITUD_APROBADA) {
    throw new ErrorApi(404, 'Solicitud no encontrada');
  }
  if (solicitud.request_status_id === SOLICITUD_PENDIENTE) {
    await membershipRepository.updateRequest(solicitud, { request_status_id: SOLICITUD_RETIRADA, resolved_at: new Date() });
  } else {
    // Una solicitud rechazada solo se quita de la lista del estudiante
    await membershipRepository.updateRequest(solicitud, { request_status_id: SOLICITUD_RETIRADA });
  }
  return true;
};

// ---------------- Directiva ----------------

/**
 * Bandeja de solicitudes pendientes del club
 */
export const fetchPendingRequests = async (userId, slug) => {
  const club = await clubRepository.findBySlugSimple(slug);
  await verificarDirectiva(userId, club);
  const solicitudes = await membershipRepository.findPendingByClub(club.id);
  return solicitudes.map((solicitud) => ({
    id: solicitud.id,
    estudiante: `${solicitud.user.first_names} ${solicitud.user.last_names}`,
    carrera: solicitud.user.career ? solicitud.user.career.name : 'Sin carrera',
    mensaje: solicitud.message || '',
    fecha: fechaCorta(solicitud.requested_at)
  }));
};

async function solicitudesDelClub(userId, slug, ids) {
  const club = await clubRepository.findBySlugSimple(slug);
  await verificarDirectiva(userId, club);
  if (!Array.isArray(ids) || ids.length === 0) throw new ErrorApi(400, 'Selecciona al menos una solicitud.');
  const solicitudes = [];
  for (const id of ids) {
    const solicitud = await membershipRepository.findRequestById(id);
    if (!solicitud || solicitud.club_id !== club.id || solicitud.request_status_id !== SOLICITUD_PENDIENTE) {
      throw new ErrorApi(400, 'Alguna de las solicitudes ya no está pendiente.');
    }
    solicitudes.push(solicitud);
  }
  return { club, solicitudes };
}

/**
 * Aprobar solicitudes (una o varias): se crea la membresía con rol "Miembro"
 */
export const approveRequests = async (userId, slug, ids) => {
  const { club, solicitudes } = await solicitudesDelClub(userId, slug, ids);
  await membershipRepository.transaction(async (transaction) => {
    for (const solicitud of solicitudes) {
      await membershipRepository.updateRequest(solicitud, {
        request_status_id: SOLICITUD_APROBADA, resolved_at: new Date(), resolved_by: userId
      }, { transaction });
      await membershipRepository.create({
        user_id: solicitud.user_id, club_id: club.id, member_role_id: ROL_MIEMBRO, membership_status_id: MEMBRESIA_ACTIVA
      }, { transaction });
    }
  });
  return solicitudes.length;
};

/**
 * Rechazar solicitudes (una o varias) con motivo obligatorio
 */
export const rejectRequests = async (userId, slug, ids, motivo = '') => {
  if (!motivo.trim()) throw new ErrorApi(400, 'El motivo del rechazo es obligatorio.');
  if (motivo.trim().length > 300) throw new ErrorApi(400, 'El motivo admite hasta 300 caracteres.');
  const { solicitudes } = await solicitudesDelClub(userId, slug, ids);
  await membershipRepository.transaction(async (transaction) => {
    for (const solicitud of solicitudes) {
      await membershipRepository.updateRequest(solicitud, {
        request_status_id: SOLICITUD_RECHAZADA, resolved_at: new Date(), resolved_by: userId, rejection_reason: motivo.trim()
      }, { transaction });
    }
  });
  return solicitudes.length;
};

/**
 * Miembros del club con su rol interno y su asistencia a las actividades del club
 */
export const fetchMembers = async (userId, slug) => {
  const club = await clubRepository.findBySlugSimple(slug);
  await verificarDirectiva(userId, club);
  const miembros = await membershipRepository.findMembersByClub(club.id);
  const asistencia = await membershipRepository.findAttendanceStats(club.id);
  return miembros.map((miembro) => ({
    id: miembro.id,
    userId: miembro.user.id,
    nombre: `${miembro.user.first_names} ${miembro.user.last_names}`,
    carrera: miembro.user.career ? miembro.user.career.name : 'Sin carrera',
    ingreso: fechaISO(miembro.joined_at),
    rol: miembro.member_role.name,
    esDirectiva: miembro.member_role.is_board,
    asistencia: asistencia.porUsuario[miembro.user.id] || 0,
    actividades: asistencia.actividades
  }));
};

async function membresiaDelClub(userId, membershipId) {
  const membresia = await membershipRepository.findById(membershipId);
  if (!membresia || membresia.membership_status_id !== MEMBRESIA_ACTIVA) throw new ErrorApi(404, 'Miembro no encontrado');
  await verificarDirectiva(userId, { id: membresia.club_id });
  return membresia;
}

/**
 * Cambiar el rol interno. Presidencia y vicepresidencia son cargos únicos.
 */
export const changeRole = async (userId, membershipId, nombreRol) => {
  const membresia = await membresiaDelClub(userId, membershipId);
  const rol = await catalogRepository.findMemberRoleByName(nombreRol);
  if (!rol) throw new ErrorApi(400, 'Rol interno no válido.');

  await membershipRepository.transaction(async (transaction) => {
    if (CARGOS_UNICOS.includes(rol.name)) {
      await membershipRepository.demoteRole(membresia.club_id, rol.id, { transaction });
    }
    await membershipRepository.update(membresia, { member_role_id: rol.id }, { transaction });
  });
  return true;
};

/**
 * Retirar a un miembro con motivo obligatorio (la membresía queda como "Removida")
 */
export const removeMember = async (userId, membershipId, motivo = '') => {
  const membresia = await membresiaDelClub(userId, membershipId);
  if (!motivo.trim()) throw new ErrorApi(400, 'El motivo del retiro es obligatorio.');
  if (membresia.user_id === userId) throw new ErrorApi(400, 'No puedes retirarte a ti mismo desde esta vista.');
  await membershipRepository.update(membresia, {
    membership_status_id: MEMBRESIA_REMOVIDA, left_at: new Date(), removal_reason: motivo.trim(), removed_by: userId
  });
  return true;
};
