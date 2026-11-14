// admin/apis/activities_apis.js
import * as activityService from '../services/activities_services.js';
import { responderOk, responderError, usuarioSesion, ErrorApi } from '../../configs/helpers.js';

// El visitante también ve la cartelera; si hay sesión se incluyen los borradores de sus clubes
function idUsuario(req) {
  return req.session && req.session.user ? req.session.user.id : null;
}

/**
 * Cartelera: actividades visibles
 */
export async function listActivities(req, res) {
  try {
    const result = await activityService.fetchAll(idUsuario(req));
    return responderOk(res, 200, 'Actividades listadas con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar las actividades');
  }
}

export async function getActivityById(req, res) {
  try {
    const result = await activityService.fetchById(req.params.id, idUsuario(req));
    if (!result) throw new ErrorApi(404, 'Actividad no encontrada');
    return responderOk(res, 200, 'Actividad obtenida con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al buscar la actividad');
  }
}

export async function createActivity(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await activityService.create(usuario.id, req.body);
    const mensaje = result.estado === 'Borrador' ? 'Borrador guardado.' : 'Actividad guardada y publicada en la cartelera.';
    return responderOk(res, 201, mensaje, result);
  } catch (error) {
    return responderError(res, error, 'Error al crear la actividad');
  }
}

export async function updateActivity(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await activityService.update(usuario.id, req.params.id, req.body);
    const mensajes = {
      Borrador: 'Borrador guardado.',
      Publicada: 'Actividad guardada y publicada en la cartelera.',
      Cerrada: 'Actividad cerrada.',
      Cancelada: 'Actividad cancelada. Ya no admite nuevas inscripciones.'
    };
    return responderOk(res, 200, mensajes[result.estado], result);
  } catch (error) {
    return responderError(res, error, 'Error al actualizar la actividad');
  }
}

export async function deleteActivity(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await activityService.remove(usuario.id, req.params.id);
    return responderOk(res, 200, 'Actividad eliminada.');
  } catch (error) {
    return responderError(res, error, 'Error al eliminar la actividad');
  }
}

export async function duplicateActivity(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await activityService.duplicate(usuario.id, req.params.id);
    return responderOk(res, 201, 'Se creó un borrador a partir de la actividad.', result);
  } catch (error) {
    return responderError(res, error, 'Error al duplicar la actividad');
  }
}
