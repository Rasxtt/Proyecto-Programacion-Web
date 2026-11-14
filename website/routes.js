// website/routes.js
import { Router } from 'express';
import * as api from './apis.js';
import * as controller from './controllers.js';

const router = Router();

router.get('/', controller.home);

// HU-1: inicio y cierre de sesión
router.get('/login', controller.loginForm);
router.post('/login', controller.ingresar);
router.get('/logout', controller.logout);
router.get('/api/v1/sessions', api.sessionInfo);

// HU-1: registro
router.get('/registro', controller.registroForm);
router.post('/registro', controller.registrar);
router.get('/cuentaCreada', controller.cuentaCreadaF);

// HU-1: mi cuenta
router.get('/miCuenta', controller.miCuenta);
router.post('/mi-cuenta', controller.guardarCuenta);
router.post('/mi-cuenta/cambiar-password', controller.cambiarPassword);

// HU-1: recuperar contraseña (paso 1, 2 y 3)
router.get('/nueva-password', controller.nuevaPasswForm);
router.post('/recuperar-acceso', controller.recuperarAcceso);
router.get('/nueva-paso2', controller.nuevaPaso2);
router.post('/recuperar-enlace', controller.reenviarEnlace);
router.get('/nueva-paso3/:token', controller.nuevaPaso3);
router.post('/nueva-paso3/:token', controller.redirigirP3);

// Rutas directas para visualizar las pantallas de error (Mockup 1.6)
router.get('/403', (req, res) => {
  res.status(403).render('403', {
    title: 'No tienes permiso para ver esta página | Vida Universitaria',
    statusCode: 403
  });
});

router.get('/404', (req, res) => {
  res.status(404).render('404', {
    title: 'No encontramos esta página | Vida Universitaria',
    statusCode: 404
  });
});

export default router;
