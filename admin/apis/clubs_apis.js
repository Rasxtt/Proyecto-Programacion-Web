// admin/apis/clubs_apis.js
import * as clubService from '../services/clubs_services.js';
import { responderOk, responderError, usuarioSesion, ErrorApi } from '../../configs/helpers.js';

/**
 * Directorio: todos los clubes
 */
export async function listClubs(req, res) {
  try {
    const result = await clubService.fetchDirectory();
    return responderOk(res, 200, 'Clubes listados con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar los clubes');
  }
}

/**
 * Clubes que administra el usuario logueado
 */
export async function listManagedClubs(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await clubService.fetchManaged(usuario.id);
    return responderOk(res, 200, 'Clubes listados con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar tus clubes');
  }
}

/**
 * Ficha de un club por su slug (ej. /api/v1/clubs/robotica)
 */
export async function getClubBySlug(req, res) {
  try {
    const result = await clubService.fetchBySlug(req.params.slug);
    if (!result) throw new ErrorApi(404, 'Club no encontrado');
    return responderOk(res, 200, 'Club obtenido con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al buscar el club');
  }
}

export async function createClub(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await clubService.create(usuario.id, req.body);
    return responderOk(res, 201, 'Club registrado con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al registrar el club');
  }
}

export async function updateClub(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await clubService.updateProfile(usuario.id, req.params.slug, req.body);
    return responderOk(res, 200, 'Perfil del club guardado con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al guardar el perfil del club');
  }
}

export async function updateClubAdmission(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await clubService.updateAdmission(usuario.id, req.params.slug, req.body);
    return responderOk(res, 200, 'Configuración de ingreso guardada con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al guardar la configuración de ingreso');
  }
}

export async function updateClubImages(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await clubService.updateImages(usuario.id, req.params.slug, req.body.imagenes);
    return responderOk(res, 200, 'Imágenes guardadas con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al guardar las imágenes');
  }
}

export async function deleteClub(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await clubService.remove(usuario.id, req.params.slug);
    return responderOk(res, 200, 'Club eliminado con éxito');
  } catch (error) {
    return responderError(res, error, 'Error al eliminar el club');
  }
}
