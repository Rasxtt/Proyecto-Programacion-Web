// configs/helpers.js
import crypto from 'crypto';

export function hasRole(session, roleName) {
  if (!session || !Array.isArray(session.roles)) {
    return false;
  }

  return session.roles.some(role => 
    role?.name?.toLowerCase() === roleName?.toLowerCase()
  );
}

export function roleHasPermission(session, roleName, permissionName) {
  if (!session?.roles?.length || !roleName || !permissionName) {
    return false;
  }

  const normalizedRole = roleName.trim().toLowerCase();
  const normalizedPermission = permissionName.trim().toLowerCase();

  const role = session.roles.find(r =>
    r?.name?.trim().toLowerCase() === normalizedRole
  );

  if (!role?.permissions?.length) {
    return false;
  }

  return role.permissions.some(permission =>
    permission?.name?.trim().toLowerCase() === normalizedPermission
  );
}

// ==========================================
// Contraseñas cifradas (scrypt de Node, sin librerías extra)
// Se guarda "salt:hash" en users.password_hash.
// ==========================================

export function cifrarPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verificarPassword(password, guardado) {
  if (!guardado || !guardado.includes(':')) return false;
  const [salt, hash] = guardado.split(':');
  const calculado = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(calculado, 'hex'));
}

// ==========================================
// Respuestas de las APIs, con el mismo formato que usa el profesor:
// { success, message, data, error }
// ==========================================

// Error con código HTTP que lanzan los servicios (ej. 403 si no es de la directiva)
export class ErrorApi extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function responderOk(res, status, message, data = null) {
  return res.status(status).json({ success: true, message, data, error: null });
}

export function responderError(res, error, message) {
  // Los ErrorApi traen su propio código y mensaje; los demás son errores del servidor (500)
  if (error instanceof ErrorApi) {
    return res.status(error.status).json({ success: false, message: error.message, data: null, error: error.message });
  }
  console.error(error.stack);
  return res.status(500).json({ success: false, message, data: null, error: error.message });
}

// Usuario logueado o error 401
export function usuarioSesion(req) {
  if (!req.session || !req.session.user) {
    throw new ErrorApi(401, 'Debes iniciar sesión.');
  }
  return req.session.user;
}
