//admin/controllers/directiva_controllers.js

export function home(req, res) {
  return res.render('directiva/home', {
    title: 'Bienvenido Owner',
  });
}