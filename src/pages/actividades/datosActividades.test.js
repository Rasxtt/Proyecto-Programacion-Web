import test from 'node:test';
import assert from 'node:assert/strict';
import { validarActividad } from './datosActividades.js';

// Actividad de ejemplo (antes salía de los datos fijos, que ahora vienen de la API)
const valida = {
  titulo: 'Taller de introducción a Arduino', descripcion: 'Sesión práctica de tres horas.',
  fecha: '2099-09-18', hora: '18:00', horaFin: '21:00', lugar: 'Laboratorio H-210', cupo: 25, inscritos: 18
};

test('permite publicar una actividad completa', () => {
  assert.deepEqual(validarActividad(valida), {});
});

test('rechaza título vacío, fecha pasada y cupo no válido', () => {
  const errores = validarActividad({ ...valida, titulo: '  ', fecha: '2000-01-01', cupo: 0 });
  assert.deepEqual(Object.keys(errores).sort(), ['cupo', 'fecha', 'titulo']);
});

test('no permite reducir el cupo por debajo de los inscritos ni usar fracciones', () => {
  assert.ok(validarActividad({ ...valida, cupo: 17 }).cupo);
  assert.ok(validarActividad({ ...valida, cupo: 25.5 }).cupo);
});

test('exige un horario coherente y los datos necesarios al publicar', () => {
  const errores = validarActividad({ ...valida, descripcion: ' ', lugar: ' ', fecha: '', hora: '', horaFin: '' });
  for (const campo of ['descripcion', 'lugar', 'fecha', 'hora', 'horaFin']) assert.ok(errores[campo]);
  assert.ok(validarActividad({ ...valida, horaFin: '17:00' }).horaFin);
});

test('permite guardar un borrador incompleto con título', () => {
  assert.deepEqual(validarActividad({ titulo: 'Nueva actividad' }, false), {});
  assert.ok(validarActividad({ titulo: ' ' }, false).titulo);
});
