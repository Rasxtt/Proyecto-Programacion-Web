// admin/apis/announcements_apis.js
import * as announcementService from '../services/announcements_services.js';
import { responderOk, responderError, usuarioSesion } from '../../configs/helpers.js';

/**
 * Tablón del club (miembros y directiva)
 */
export async function getBoard(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await announcementService.fetchBoard(usuario, req.params.slug);
    return responderOk(res, 200, 'Tablón obtenido con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al obtener el tablón');
  }
}

/**
 * Anuncios públicos del club (ficha pública)
 */
export async function listPublicAnnouncements(req, res) {
  try {
    const result = await announcementService.fetchPublic(req.params.slug);
    return responderOk(res, 200, 'Anuncios listados con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar los anuncios');
  }
}

export async function createAnnouncement(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await announcementService.createAnnouncement(usuario.id, req.params.slug, req.body);
    return responderOk(res, 201, 'El anuncio se publicó en el tablón.', result);
  } catch (error) {
    return responderError(res, error, 'Error al publicar el anuncio');
  }
}

export async function updateAnnouncement(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await announcementService.updateAnnouncement(usuario.id, req.params.id, req.body);
    return responderOk(res, 200, 'El anuncio se actualizó.', result);
  } catch (error) {
    return responderError(res, error, 'Error al actualizar el anuncio');
  }
}

export async function deleteAnnouncement(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await announcementService.deleteAnnouncement(usuario.id, req.params.id);
    return responderOk(res, 200, 'El anuncio se eliminó del tablón.');
  } catch (error) {
    return responderError(res, error, 'Error al eliminar el anuncio');
  }
}

export async function createComment(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await announcementService.createComment(usuario.id, req.params.id, req.body.texto);
    return responderOk(res, 201, 'Tu comentario se publicó.');
  } catch (error) {
    return responderError(res, error, 'Error al publicar el comentario');
  }
}

export async function updateComment(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await announcementService.updateComment(usuario.id, req.params.id, req.body.texto);
    return responderOk(res, 200, 'Tu comentario se actualizó.');
  } catch (error) {
    return responderError(res, error, 'Error al actualizar el comentario');
  }
}

export async function deleteComment(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await announcementService.deleteComment(usuario.id, req.params.id);
    return responderOk(res, 200, 'Tu comentario se eliminó.');
  } catch (error) {
    return responderError(res, error, 'Error al eliminar el comentario');
  }
}
