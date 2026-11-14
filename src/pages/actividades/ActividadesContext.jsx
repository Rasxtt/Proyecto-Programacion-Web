import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const ActividadesContext = createContext(null);

// Carga desde la API los clubes y las actividades que usan casi todas las vistas.
// Mientras carga muestra un aviso; así las pantallas siempre reciben los datos listos.
export function ActividadesProvider({ children }) {
  const [actividades, setActividades] = useState([]);
  const [clubes, setClubes] = useState({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    _cargarDatos();
  }, []);

  const _cargarDatos = async () => {
    try {
      const respuestaClubes = await axios.get('/api/v1/clubs');
      // { robotica: { nombre, iniciales, categoria, ... } } para buscar un club por su slug
      const mapa = {};
      respuestaClubes.data.data.forEach((club) => { mapa[club.slug] = club; });
      setClubes(mapa);
      await recargarActividades();
      setError('');
    } catch (error) {
      console.error(error);
      setError('No pudimos cargar la información. Revisa tu conexión e inténtalo nuevamente.');
    } finally {
      setCargando(false);
    }
  };

  async function recargarActividades() {
    const respuesta = await axios.get('/api/v1/activities');
    setActividades(respuesta.data.data);
  }

  // Crea la actividad si no tiene id; si lo tiene, la actualiza (también publicar, cerrar o cancelar).
  // Devuelve { actividad, message } o lanza el error con el mensaje del servidor.
  async function guardarActividad(actividad) {
    const respuesta = actividad.id
      ? await axios.put('/api/v1/activities/' + actividad.id, actividad)
      : await axios.post('/api/v1/activities', actividad);
    await recargarActividades();
    return { actividad: respuesta.data.data, message: respuesta.data.message };
  }

  async function eliminarActividad(id) {
    const respuesta = await axios.delete('/api/v1/activities/' + id);
    await recargarActividades();
    return respuesta.data.message;
  }

  async function duplicarActividad(id) {
    const respuesta = await axios.post('/api/v1/activities/' + id + '/duplicate');
    await recargarActividades();
    return respuesta.data.message;
  }

  if (cargando) return <p style={{ padding: '32px 56px' }}>Cargando…</p>;
  if (error) return <p style={{ padding: '32px 56px', color: '#B4322B' }}>{error}</p>;

  return (
    <ActividadesContext.Provider value={{ actividades, clubes, guardarActividad, eliminarActividad, duplicarActividad, recargarActividades }}>
      {children}
    </ActividadesContext.Provider>
  );
}

export function useActividades() {
  return useContext(ActividadesContext);
}

// Mensaje de error que devuelve la API (o uno genérico)
export function mensajeDeError(error, generico = 'Ocurrió un error. Inténtalo nuevamente.') {
  return error.response?.data?.message || generico;
}
