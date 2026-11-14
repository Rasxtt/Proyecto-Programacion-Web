// admin/apis/memberships_apis.js
import * as membershipService from '../services/memberships_services.js';
import { responderOk, responderError, usuarioSesion } from '../../configs/helpers.js';

/**
 * "Mis clubes" del estudiante logueado
 */
export async function listMyClubs(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await membershipService.fetchMyClubs(usuario.id);
    return responderOk(res, 200, 'Membresías listadas con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar tus clubes');
  }
}

/**
 * Retiro voluntario de un club
 */
export async function leaveClub(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await membershipService.leaveClub(usuario.id, req.params.id);
    return responderOk(res, 200, 'Te retiraste del club');
  } catch (error) {
    return responderError(res, error, 'Error al retirarte del club');
  }
}

/**
 * Solicitar ingreso a un club
 */
export async function createRequest(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await membershipService.requestMembership(usuario.id, req.params.slug, req.body.mensaje);
    const mensaje = result.estado === 'aprobada'
      ? 'El club tiene ingreso abierto: ya eres miembro.'
      : 'Solicitud enviada. La directiva revisará tu solicitud.';
    return responderOk(res, 201, mensaje, result);
  } catch (error) {
    return responderError(res, error, 'Error al enviar la solicitud');
  }
}

/**
 * El estudiante retira su solicitud
 */
export async function withdrawRequest(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await membershipService.withdrawRequest(usuario.id, req.params.id);
    return responderOk(res, 200, 'Solicitud retirada');
  } catch (error) {
    return responderError(res, error, 'Error al retirar la solicitud');
  }
}

/**
 * Bandeja de solicitudes del club (directiva)
 */
export async function listClubRequests(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await membershipService.fetchPendingRequests(usuario.id, req.params.slug);
    return responderOk(res, 200, 'Solicitudes listadas con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar las solicitudes');
  }
}

export async function approveRequests(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const cantidad = await membershipService.approveRequests(usuario.id, req.params.slug, req.body.ids);
    return responderOk(res, 200, cantidad === 1 ? 'La solicitud fue aprobada.' : `Se aprobaron ${cantidad} solicitudes.`);
  } catch (error) {
    return responderError(res, error, 'Error al aprobar las solicitudes');
  }
}

export async function rejectRequests(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const cantidad = await membershipService.rejectRequests(usuario.id, req.params.slug, req.body.ids, req.body.motivo);
    return responderOk(res, 200, cantidad === 1
      ? 'La solicitud fue rechazada y el motivo quedó registrado.'
      : `Se rechazaron ${cantidad} solicitudes y se registró el motivo.`);
  } catch (error) {
    return responderError(res, error, 'Error al rechazar las solicitudes');
  }
}

/**
 * Miembros del club (directiva)
 */
export async function listClubMembers(req, res) {
  try {
    const usuario = usuarioSesion(req);
    const result = await membershipService.fetchMembers(usuario.id, req.params.slug);
    return responderOk(res, 200, 'Miembros listados con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar los miembros');
  }
}

export async function changeMemberRole(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await membershipService.changeRole(usuario.id, req.params.id, req.body.rol);
    return responderOk(res, 200, 'Rol interno actualizado');
  } catch (error) {
    return responderError(res, error, 'Error al cambiar el rol');
  }
}

export async function removeMember(req, res) {
  try {
    const usuario = usuarioSesion(req);
    await membershipService.removeMember(usuario.id, req.params.id, req.body.motivo);
    return responderOk(res, 200, 'El miembro fue retirado del club');
  } catch (error) {
    return responderError(res, error, 'Error al retirar al miembro');
  }
}
