// website/services.js
// Reglas de la HU-1: inicio de sesión, registro, "Mi cuenta" y recuperación de contraseña.
import crypto from 'crypto';
import userRepository from './repositories.js';
import { cifrarPassword, verificarPassword } from '../configs/helpers.js';

const MAX_INTENTOS = 5;
const MINUTOS_BLOQUEO = 15;
const CORREO_INSTITUCIONAL = /^[^\s@]+@aloe\.ulima\.edu\.pe$/i;

function iniciales(nombres, apellidos) {
  return `${nombres.trim()[0] || ''}${apellidos.trim()[0] || ''}`.toUpperCase();
}

/**
 * Datos del usuario que se guardan en la sesión.
 * role: 'admin', 'directiva' (si tiene un cargo de directiva en algún club) o 'student'.
 */
export function armarUsuarioSesion(user) {
  const esDirectiva = user.memberships.some((membresia) => membresia.member_role.is_board);
  let role = 'student';
  if (user.role.name === 'Administrador') role = 'admin';
  else if (esDirectiva) role = 'directiva';

  const primerNombre = user.first_names.split(' ')[0];
  return {
    id: user.id,
    nombres: user.first_names,
    apellidos: user.last_names,
    nombre: `${user.first_names} ${user.last_names}`,
    nombreCorto: `${primerNombre} ${user.last_names[0]}.`,
    iniciales: iniciales(user.first_names, user.last_names),
    email: user.email,
    role
  };
}

/**
 * Inicio de sesión: valida contraseña, intentos fallidos y bloqueo temporal.
 * Devuelve { usuario } o { error }.
 */
export const login = async (correo, contrasena) => {
  if (!correo || !contrasena) {
    return { error: 'Ingresa tu correo y tu contraseña.' };
  }

  const user = await userRepository.findByEmail(correo.trim());
  // Mismo mensaje si no existe el correo, para no revelar qué cuentas están registradas
  if (!user) return { error: 'Correo o contraseña incorrectos.' };

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    return { error: 'Tu cuenta está bloqueada temporalmente por varios intentos fallidos. Inténtalo más tarde.' };
  }

  if (!verificarPassword(contrasena, user.password_hash)) {
    const intentos = user.failed_attempts + 1;
    if (intentos >= MAX_INTENTOS) {
      await userRepository.update(user.id, {
        failed_attempts: 0,
        locked_until: new Date(Date.now() + MINUTOS_BLOQUEO * 60 * 1000)
      });
      return { error: `Has superado el límite de intentos. Tu cuenta quedó bloqueada por ${MINUTOS_BLOQUEO} minutos.` };
    }
    await userRepository.update(user.id, { failed_attempts: intentos });
    return { error: `Correo o contraseña incorrectos. Te quedan ${MAX_INTENTOS - intentos} intentos antes del bloqueo temporal.` };
  }

  if (!user.email_verified) {
    return { error: 'Tu cuenta existe pero aún no verificas tu correo. Revisa tu bandeja.' };
  }

  await userRepository.update(user.id, { failed_attempts: 0, locked_until: null });
  return { usuario: armarUsuarioSesion(user) };
};

/**
 * Carreras e intereses para los formularios de registro y "Mi cuenta"
 */
export const fetchFormData = async () => {
  const carreras = await userRepository.findCareers();
  const intereses = await userRepository.findInterests();
  return {
    carreras: carreras.map((carrera) => carrera.toJSON()),
    intereses: intereses.map((interes) => interes.toJSON())
  };
};

function aLista(valor) {
  if (!valor) return [];
  return Array.isArray(valor) ? valor : [valor];
}

/**
 * Registro de estudiante. Repite en el servidor las validaciones del formulario.
 * Devuelve { usuario } o { errores }.
 */
export const register = async (datos) => {
  const errores = {};
  const nombres = (datos.nombres || '').trim();
  const apellidos = (datos.apellidos || '').trim();
  const correo = (datos.correo || '').trim().toLowerCase();
  const ciclo = Number(datos.ciclo);
  const nombresIntereses = aLista(datos.intereses);

  if (!nombres) errores.nombres = 'Ingresa tus nombres.';
  if (!apellidos) errores.apellidos = 'Ingresa tus apellidos.';
  if (!CORREO_INSTITUCIONAL.test(correo)) errores.correo = 'Usa tu correo institucional (@aloe.ulima.edu.pe).';
  if (!datos.contrasena || datos.contrasena.length < 8) errores.contrasena = 'La contraseña debe tener al menos 8 caracteres.';
  if (datos.contrasena !== datos.confirmarContrasena) errores.confirmarContrasena = 'Las contraseñas no coinciden.';
  if (!datos.carrera) errores.carrera = 'Selecciona tu carrera.';
  if (!Number.isInteger(ciclo) || ciclo < 1 || ciclo > 12) errores.ciclo = 'Selecciona tu ciclo.';
  if (nombresIntereses.length === 0) errores.intereses = 'Elige al menos un interés.';
  if (datos.aceptaTerminos !== 'si') errores.aceptaTerminos = 'Debes aceptar los términos y condiciones.';

  if (!errores.correo && await userRepository.findByEmail(correo)) {
    errores.correo = 'Ya existe una cuenta con este correo.';
  }
  if (Object.keys(errores).length > 0) return { errores };

  const intereses = await userRepository.findInterestsByNames(nombresIntereses);
  await userRepository.create({
    first_names: nombres,
    last_names: apellidos,
    email: correo,
    password_hash: cifrarPassword(datos.contrasena),
    cycle: ciclo,
    // No se envían correos (fuera del alcance), así que la cuenta queda verificada al crearse.
    email_verified: true,
    role_id: 2, // Estudiante
    career_id: Number(datos.carrera)
  }, intereses.map((interes) => interes.id));

  const creado = await userRepository.findByEmail(correo);
  return { usuario: armarUsuarioSesion(creado) };
};

/**
 * Datos para la vista "Mi cuenta"
 */
export const fetchAccount = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) return null;
  const stats = await userRepository.findStats(userId);
  return {
    id: user.id,
    nombre: `${user.first_names} ${user.last_names}`,
    nombres: user.first_names,
    apellidos: user.last_names,
    correo: user.email,
    celular: user.phone || '',
    ciclo: user.cycle,
    carreraId: user.career_id,
    carrera: user.career ? user.career.name : 'Sin carrera',
    intereses: user.interests.map((interes) => interes.name),
    stats
  };
};

export const updateAccount = async (userId, datos) => {
  const errores = {};
  const nombres = (datos.nombres || '').trim();
  const apellidos = (datos.apellidos || '').trim();
  const ciclo = Number(datos.ciclo);
  const celular = (datos.celular || '').trim();

  if (!nombres) errores.nombres = 'Ingresa tus nombres.';
  if (!apellidos) errores.apellidos = 'Ingresa tus apellidos.';
  if (!Number.isInteger(ciclo) || ciclo < 1 || ciclo > 12) errores.ciclo = 'Selecciona tu ciclo.';
  if (celular && !/^[0-9+\s-]{7,15}$/.test(celular)) errores.celular = 'El celular solo admite números, espacios y guiones.';
  if (Object.keys(errores).length > 0) return { errores };

  await userRepository.update(userId, {
    first_names: nombres,
    last_names: apellidos,
    cycle: ciclo,
    phone: celular || null,
    career_id: datos.carrera ? Number(datos.carrera) : null
  });

  const intereses = await userRepository.findInterestsByNames(aLista(datos.intereses));
  await userRepository.replaceInterests(userId, intereses.map((interes) => interes.id));
  return { ok: true };
};

export const changePassword = async (userId, datos) => {
  const user = await userRepository.findById(userId);
  if (!verificarPassword(datos.passwordActual || '', user.password_hash)) {
    return { error: 'La contraseña actual no es correcta.' };
  }
  if (!datos.passwordNueva || datos.passwordNueva.length < 8) {
    return { error: 'La nueva contraseña debe tener al menos 8 caracteres.' };
  }
  if (datos.passwordNueva !== datos.passwordConfirmar) {
    return { error: 'Las contraseñas nuevas no coinciden.' };
  }
  await userRepository.update(userId, { password_hash: cifrarPassword(datos.passwordNueva) });
  return { ok: true };
};

// ---------------- Recuperación de contraseña ----------------

/**
 * Crea un enlace de recuperación válido por 1 hora.
 * Como no se envían correos, se devuelve el token para mostrar el enlace en pantalla.
 */
export const requestPasswordReset = async (correo) => {
  const user = await userRepository.findByEmail((correo || '').trim());
  if (!user) return { token: null };
  const token = crypto.randomBytes(16).toString('hex');
  await userRepository.createPasswordReset({
    token,
    expires_at: new Date(Date.now() + 60 * 60 * 1000),
    user_id: user.id
  });
  return { token };
};

export const isValidResetToken = async (token) => {
  return Boolean(await userRepository.findValidPasswordReset(token));
};

export const resetPassword = async (token, password, confirmarPassword) => {
  const enlace = await userRepository.findValidPasswordReset(token);
  if (!enlace) return { error: 'El enlace de recuperación no es válido o ya venció.' };
  if (!password || password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return { error: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número.' };
  }
  if (password !== confirmarPassword) return { error: 'Las contraseñas no coinciden.' };

  await userRepository.update(enlace.user_id, {
    password_hash: cifrarPassword(password),
    failed_attempts: 0,
    locked_until: null
  });
  await enlace.update({ used_at: new Date() });
  return { ok: true };
};
