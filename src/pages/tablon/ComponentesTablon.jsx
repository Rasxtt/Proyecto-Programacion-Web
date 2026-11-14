import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ModalActividad } from '../actividades/ComponentesActividades';
import { useActividades } from '../actividades/ActividadesContext';
import { useTablon } from './TablonContext';
import { PRIORIDADES, VISIBILIDADES, validarAnuncio } from './datosTablon';
import './Tablon.css';

// Barra de contexto del club para el estudiante miembro (mockups 6.1 y 6.2).
export function BarraClubEstudiante({ idClub, membresia }) {
  const { clubes } = useActividades();
  const club = clubes[idClub];
  return (
    <div className="act-club-nav">
      <span className="act-avatar">{club.iniciales}</span>
      <strong>{club.nombre}</strong>
      <nav aria-label="Navegación del club">
        <Link to={`/clubes/${idClub}`}>Ficha</Link>
        <Link to="/cartelera">Actividades</Link>
        <NavLink to={`/clubes/${idClub}/tablon`}>Tablón</NavLink>
      </nav>
      {membresia && (
        <span className="tb-membresia">
          Miembro desde {membresia.desde} · {membresia.rol}
        </span>
      )}
    </div>
  );
}

export function EtiquetaPrioridad({ prioridad }) {
  return <span className={`tb-prioridad tb-prioridad-${prioridad}`}>{PRIORIDADES[prioridad]}</span>;
}

// Modal de la directiva para crear un anuncio o editar uno existente.
// Si recibe "anuncio" se edita; si no, se crea uno nuevo.
export function ModalAnuncio({ idClub, anuncio, onClose, onGuardado }) {
  const { guardarAnuncio } = useTablon();
  const [form, setForm] = useState({
    titulo: anuncio ? anuncio.titulo : '',
    contenido: anuncio ? anuncio.contenido : '',
    prioridad: anuncio ? anuncio.prioridad : 'informativo',
    visibilidad: anuncio ? anuncio.visibilidad : 'miembros',
    fijado: anuncio ? anuncio.fijado : false
  });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');

  function cambiar(campo, valor) {
    setForm({ ...form, [campo]: valor });
    // Al corregir un campo se quita su error.
    if (errores[campo]) setErrores({ ...errores, [campo]: undefined });
  }

  async function publicar(event) {
    event.preventDefault();
    const nuevosErrores = validarAnuncio(form);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    try {
      // Si es una edición se envía el id; el autor y la fecha los pone el servidor
      const mensaje = await guardarAnuncio({ ...form, id: anuncio ? anuncio.id : undefined });
      onGuardado(mensaje);
    } catch (error) {
      setErrorServidor(error.response?.data?.message || 'No se pudo guardar el anuncio.');
    }
  }

  return (
    <ModalActividad titulo={anuncio ? 'Editar anuncio' : 'Nuevo anuncio'} onClose={onClose}>
      <form className="tb-form" onSubmit={publicar} noValidate>
        <div className="act-field">
          <label htmlFor="tb-titulo">Título</label>
          <input id="tb-titulo" value={form.titulo} onChange={(e) => cambiar('titulo', e.target.value)}
            aria-invalid={Boolean(errores.titulo)} aria-describedby={errores.titulo ? 'tb-error-titulo' : undefined} />
          {errores.titulo && <span id="tb-error-titulo" className="act-error">{errores.titulo}</span>}
        </div>

        <div className="act-field">
          <label htmlFor="tb-contenido">Contenido</label>
          <textarea id="tb-contenido" rows="4" value={form.contenido} onChange={(e) => cambiar('contenido', e.target.value)}
            aria-invalid={Boolean(errores.contenido)} aria-describedby={errores.contenido ? 'tb-error-contenido' : undefined} />
          {errores.contenido && <span id="tb-error-contenido" className="act-error">{errores.contenido}</span>}
        </div>

        <div className="tb-form-fila">
          <div className="act-field">
            <label htmlFor="tb-prioridad">Prioridad</label>
            <select id="tb-prioridad" value={form.prioridad} onChange={(e) => cambiar('prioridad', e.target.value)}>
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="informativo">Informativo</option>
            </select>
          </div>
          <div className="act-field">
            <label htmlFor="tb-visibilidad">Visibilidad</label>
            <select id="tb-visibilidad" value={form.visibilidad} onChange={(e) => cambiar('visibilidad', e.target.value)}>
              <option value="miembros">{VISIBILIDADES.miembros}</option>
              <option value="publica">{VISIBILIDADES.publica}</option>
            </select>
          </div>
        </div>

        <label className="act-toggle-row">
          <span>
            <strong>Fijar al inicio del tablón</strong>
            <small>Los anuncios fijados aparecen sobre los demás.</small>
          </span>
          <input type="checkbox" checked={form.fijado} onChange={(e) => cambiar('fijado', e.target.checked)} />
        </label>

        {errorServidor && <p className="act-error" role="alert">{errorServidor}</p>}
        <div className="act-modal-actions">
          <button type="button" className="act-btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="act-btn act-btn-primary">{anuncio ? 'Guardar cambios' : 'Publicar anuncio'}</button>
        </div>
      </form>
    </ModalActividad>
  );
}

// Confirmación antes de eliminar (anuncios o comentarios).
export function ModalEliminar({ titulo, texto, onClose, onConfirmar }) {
  return (
    <ModalActividad titulo={titulo} onClose={onClose} peligro>
      <p>{texto}</p>
      <div className="act-modal-actions">
        <button type="button" className="act-btn" onClick={onClose}>Volver</button>
        <button type="button" className="act-btn act-btn-danger" onClick={onConfirmar}>Eliminar</button>
      </div>
    </ModalActividad>
  );
}

// Mensaje de resultado de una operación (publicar, editar, eliminar, comentar).
export function AvisoTablon({ mensaje, onCerrar }) {
  if (!mensaje) return null;
  return (
    <div className="act-notice" role="status">
      <span>{mensaje}</span>
      <button type="button" aria-label="Cerrar aviso" onClick={onCerrar}>×</button>
    </div>
  );
}
