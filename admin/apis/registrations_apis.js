// admin/apis/registrations_apis.js
import * as registrationService from '../services/registrations_services.js';
import { responderOk, responderError, usuarioSesion } from '../../configs/helpers.js';

/**
 * Inscripciones, membresías y solicitudes del estudiante logueado
 */
export async function listMyRegistrations(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await registrationService.fetchMyData(usuario.id);
    return responderOk(res, 200, 'Inscripciones listadas con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar tus inscripciones');
  }
}

export async function createRegistration(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await registrationService.register(usuario.id, req.params.id, req.body.modalidad);
    const mensaje = result.estado === 'Confirmada' ? '¡Quedaste inscrito!' : `Estás en lista de espera, en la posición ${result.posicion}.`;
    return responderOk(res, 201, mensaje, result);
  } catch (error) {
    return responderError(res, error, 'Error al inscribirte');
  }
}

export async function cancelRegistration(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const mensaje = await registrationService.cancel(usuario.id, req.params.id);
    return responderOk(res, 200, mensaje);
  } catch (error) {
    return responderError(res, error, 'Error al cancelar la inscripción');
  }
}

/**
 * Inscritos de una actividad (directiva)
 */
export async function listActivityRegistrations(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await registrationService.fetchRegistrants(usuario.id, req.params.id);
    return responderOk(res, 200, 'Inscritos listados con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar los inscritos');
  }
}

export async function getAttendance(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await registrationService.fetchAttendance(usuario.id, req.params.id);
    return responderOk(res, 200, 'Asistencia obtenida con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al obtener la asistencia');
  }
}

export async function saveAttendance(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await registrationService.saveAttendance(usuario.id, req.params.id, req.body.registros);
    return responderOk(res, 200, 'Asistencia guardada.', result);
  } catch (error) {
    return responderError(res, error, 'Error al guardar la asistencia');
  }
}

export async function closeAttendance(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await registrationService.closeAttendance(usuario.id, req.params.id);
    return responderOk(res, 200, 'Registro de asistencia cerrado.', result);
  } catch (error) {
    return responderError(res, error, 'Error al cerrar el registro de asistencia');
  }
}
