//admin/controllers/visitante_controllers.js

export function home(req, res) {
  return res.render('visitante/home', {
    title: 'Bienvenido Owner',
  });
}