import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';

const TablonContext = createContext(null);

const TABLON_VACIO = {
  slug: '', cargado: false, puedeVer: false, esDirectiva: false, miembros: 0,
  membresia: null, usuario: { nombre: '', iniciales: '' }, anuncios: [], comentarios: []
};

// Tablón del club que se está viendo, con los datos de la API (base de datos).
// Las operaciones llaman a la API y después vuelven a cargar el tablón.
// Si el servidor rechaza algo, la función lanza el error para que la pantalla muestre el mensaje.
export function TablonProvider({ children }) {
  const [tablon, setTablon] = useState(TABLON_VACIO);

  async function cargarTablon(slug) {
    const respuesta = await axios.get(`/api/v1/clubs/${slug}/board`);
    setTablon({ ...respuesta.data.data, slug, cargado: true });
  }

  // Crea el anuncio si no tiene id; si lo tiene, lo actualiza
  async function guardarAnuncio(anuncio) {
    const respuesta = anuncio.id
      ? await axios.put(`/api/v1/announcements/${anuncio.id}`, anuncio)
      : await axios.post(`/api/v1/clubs/${tablon.slug}/announcements`, anuncio);
    await cargarTablon(tablon.slug);
    return respuesta.data.message;
  }

  // Al eliminar un anuncio también se borran sus comentarios (ON DELETE CASCADE)
  async function eliminarAnuncio(id) {
    const respuesta = await axios.delete(`/api/v1/announcements/${id}`);
    await cargarTablon(tablon.slug);
    return respuesta.data.message;
  }

  async function agregarComentario(anuncioId, texto) {
    const respuesta = await axios.post(`/api/v1/announcements/${anuncioId}/comments`, { texto });
    await cargarTablon(tablon.slug);
    return respuesta.data.message;
  }

  async function editarComentario(id, texto) {
    const respuesta = await axios.put(`/api/v1/comments/${id}`, { texto });
    await cargarTablon(tablon.slug);
    return respuesta.data.message;
  }

  async function eliminarComentario(id) {
    const respuesta = await axios.delete(`/api/v1/comments/${id}`);
    await cargarTablon(tablon.slug);
    return respuesta.data.message;
  }

  return (
    <TablonContext.Provider value={{
      tablon, anuncios: tablon.anuncios, comentarios: tablon.comentarios,
      cargarTablon, guardarAnuncio, eliminarAnuncio, agregarComentario, editarComentario, eliminarComentario
    }}>
      {children}
    </TablonContext.Provider>
  );
}

export function useTablon() {
  return useContext(TablonContext);
}
