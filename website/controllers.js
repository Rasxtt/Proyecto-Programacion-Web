import * as userService from './services.js';

const TITULO = 'Vida Universitaria - Clubes y Actividades Estudiantiles | Universidad de Lima';

// Página a la que entra cada rol después de iniciar sesión
function rutaInicio(role) {
  if (role === 'admin') return '/admin';
  if (role === 'directiva') return '/directiva';
  return '/estudiante';
}

export function home(req, res) {
  return res.render('website/home', {
    title: TITULO,
    currentPage: 'home',
    description: 'Plataforma oficial de clubes estudiantiles y actividades extracurriculares de la Universidad de Lima.'
  });
}

export function loginForm(req, res) {
  return res.render('website/login', {
    title: TITULO,
    currentPage: 'login',
    description: 'Login de la Plataforma',
    mensajeExito: req.query.mensaje || ''
  });
}

export async function ingresar(req, res) {
  const { correo, contrasena } = req.body;

  try {
    const resultado = await userService.login(correo, contrasena);

    if (resultado.error) {
      return res.render('website/login', {
        title: TITULO,
        currentPage: 'login',
        description: 'Login de la Plataforma',
        huboError: true,
        mensajeError: resultado.error
      });
    }

    // Se guarda el usuario en la sesión. "role" se mantiene aparte porque lo usan los middlewares y las vistas.
    req.session.user = resultado.usuario;
    req.session.role = resultado.usuario.role;
    req.session.correo = resultado.usuario.email;

    return req.session.save(() => res.redirect(rutaInicio(resultado.usuario.role)));
  } catch (error) {
    console.error(error.stack);
    return res.status(500).render('website/login', {
      title: TITULO,
      currentPage: 'login',
      huboError: true,
      mensajeError: 'No pudimos conectar con el servidor. Inténtalo nuevamente.'
    });
  }
}

export function logout(req, res) {
  req.session.destroy(() => res.redirect('/login'));
}

// ---------------- Registro ----------------

export async function registroForm(req, res) {
  const datosFormulario = await userService.fetchFormData();
  return res.render('website/register', {
    title: 'Registrarse',
    ...datosFormulario,
    valores: {},
    errores: {}
  });
}

export async function registrar(req, res) {
  try {
    const resultado = await userService.register(req.body);

    if (resultado.errores) {
      const datosFormulario = await userService.fetchFormData();
      return res.status(400).render('website/register', {
        title: 'Registrarse',
        ...datosFormulario,
        valores: req.body,
        errores: resultado.errores
      });
    }

    return res.redirect('/cuentaCreada');
  } catch (error) {
    console.error(error.stack);
    return res.status(500).send('Error interno al crear la cuenta');
  }
}

export function cuentaCreadaF(req, res) {
  return res.render('website/cuentaCreada', {
    title: 'Creación de la cuenta',
  });
}

// ---------------- Mi cuenta ----------------

export async function miCuenta(req, res) {
  if (!req.session.user) return res.redirect('/login');

  const usuario = await userService.fetchAccount(req.session.user.id);
  const datosFormulario = await userService.fetchFormData();
  return res.render('website/miCuenta', {
    title: 'Mi cuenta',
    usuario,
    ...datosFormulario,
    mensaje: req.query.mensaje || '',
    error: req.query.error || ''
  });
}

export async function guardarCuenta(req, res) {
  if (!req.session.user) return res.redirect('/login');

  const resultado = await userService.updateAccount(req.session.user.id, req.body);
  if (resultado.errores) {
    const error = Object.values(resultado.errores)[0];
    return res.redirect('/miCuenta?error=' + encodeURIComponent(error));
  }

  // Se actualiza el nombre que se muestra en las cabeceras
  req.session.user.nombres = req.body.nombres.trim();
  req.session.user.apellidos = req.body.apellidos.trim();
  req.session.user.nombre = `${req.session.user.nombres} ${req.session.user.apellidos}`;
  return req.session.save(() => res.redirect('/miCuenta?mensaje=' + encodeURIComponent('Tus datos se guardaron.')));
}

export async function cambiarPassword(req, res) {
  if (!req.session.user) return res.redirect('/login');

  const resultado = await userService.changePassword(req.session.user.id, req.body);
  if (resultado.error) {
    return res.redirect('/miCuenta?error=' + encodeURIComponent(resultado.error));
  }
  return res.redirect('/miCuenta?mensaje=' + encodeURIComponent('Tu contraseña se actualizó.'));
}

// ---------------- Recuperar contraseña ----------------

export function nuevaPasswForm(req, res) {
  return res.render('website/new-passw', {
    title: 'Recuperar contraseña',
  });
}

// Paso 1: se crea el enlace y se pasa al paso 2
export async function recuperarAcceso(req, res) {
  const correo = (req.body.correo || '').trim();
  const { token } = await userService.requestPasswordReset(correo);
  req.session.recuperacion = { correo, token };
  return req.session.save(() => res.redirect('/nueva-paso2'));
}

// Paso 2: "Revisa tu correo". Como no se envían correos, se muestra el enlace en la página.
export function nuevaPaso2(req, res) {
  const recuperacion = req.session.recuperacion || {};
  return res.render('website/recuperarP2', {
    title: 'Recuperar contraseña paso2',
    correo: recuperacion.correo || '',
    enlace: recuperacion.token ? `/nueva-paso3/${recuperacion.token}` : ''
  });
}

// Botón "Reenviar enlace" del paso 2 (responde JSON)
export async function reenviarEnlace(req, res) {
  const { token } = await userService.requestPasswordReset(req.body.correo);
  if (token) req.session.recuperacion = { correo: req.body.correo, token };
  return res.json({
    success: true,
    message: 'Si la cuenta está registrada, generamos un nuevo enlace de recuperación.',
    data: token ? { enlace: `/nueva-paso3/${token}` } : null,
    error: null
  });
}

// Paso 3: formulario de nueva contraseña
export async function nuevaPaso3(req, res) {
  const { token } = req.params;
  const valido = await userService.isValidResetToken(token);
  return res.render('website/recuperarP3', {
    title: 'Recuperar contraseña paso3',
    token,
    error: valido ? '' : 'El enlace de recuperación no es válido o ya venció. Solicita uno nuevo.'
  });
}

export async function redirigirP3(req, res) {
  const { token } = req.params;
  const { password, confirmarPassword } = req.body;

  const resultado = await userService.resetPassword(token, password, confirmarPassword);
  if (resultado.error) {
    return res.status(400).render('website/recuperarP3', {
      title: 'Recuperar contraseña paso3',
      token,
      error: resultado.error
    });
  }

  delete req.session.recuperacion;
  return res.redirect('/login?mensaje=' + encodeURIComponent('Tu contraseña se actualizó. Ya puedes iniciar sesión.'));
}
