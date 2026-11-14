// HU6 - Vista 6.2: anuncio con comentarios.
// Los miembros comentan y pueden editar o eliminar solo sus propios comentarios.
// La directiva puede además editar o eliminar el anuncio.
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useActividades } from '../actividades/ActividadesContext';
import { BarraClubActividades } from '../actividades/ComponentesActividades';
import { useTablon } from './TablonContext';
import { fechaConHora, tiempoRelativo } from './datosTablon';
import { AvisoTablon, BarraClubEstudiante, EtiquetaPrioridad, ModalAnuncio, ModalEliminar } from './ComponentesTablon';

export default function DetalleAnuncio({ modo = 'estudiante' }) {
  const { id, anuncioId } = useParams();
  const navigate = useNavigate();
  const { tablon, anuncios, comentarios, cargarTablon, eliminarAnuncio, agregarComentario, editarComentario, eliminarComentario } = useTablon();
  const { clubes } = useActividades();

  const [nuevoComentario, setNuevoComentario] = useState('');
  const [errorComentario, setErrorComentario] = useState('');
  const [comentarioEditando, setComentarioEditando] = useState(null); // id del comentario que se edita
  const [textoEditado, setTextoEditado] = useState('');
  const [comentarioEliminar, setComentarioEliminar] = useState(null);
  const [modalEditar, setModalEditar] = useState(false);
  const [modalEliminar, setModalEliminar] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Se carga el tablón del club desde la API (si todavía no está cargado)
  useEffect(() => {
    if (tablon.slug !== id) cargarTablon(id).catch((error) => setMensaje(error.response?.data?.message || 'No se pudo cargar el anuncio.'));
  }, [id]);

  // Los permisos los decide el servidor
  const esDirectiva = modo === 'directiva' && tablon.esDirectiva;
  const usuario = tablon.usuario;
  const membresia = tablon.membresia;
  const rutaTablon = modo === 'directiva' ? `/directiva/club/${id}/tablon` : `/clubes/${id}/tablon`;

  const club = clubes[id];
  const anuncio = anuncios.find((item) => item.id === anuncioId && item.clubId === id);

  if (!tablon.cargado || tablon.slug !== id) {
    return <div className="act-page act-container"><p>{mensaje || 'Cargando…'}</p></div>;
  }

  // El anuncio no existe, o el usuario no es miembro del club.
  if (!club || !anuncio || !tablon.puedeVer) {
    return (
      <div className="act-page act-container">
        <section className="act-panel tb-vacio">
          <h1>Anuncio no disponible</h1>
          <p>El anuncio no existe o solo lo pueden ver los miembros del club.</p>
          <Link className="act-btn act-btn-primary" to={rutaTablon}>Volver al tablón</Link>
        </section>
      </div>
    );
  }

  const delAnuncio = comentarios.filter((comentario) => comentario.anuncioId === anuncio.id);

  // Cada operación se guarda en la base de datos; si el servidor la rechaza se muestra su mensaje
  async function ejecutar(operacion) {
    try {
      setMensaje(await operacion());
      return true;
    } catch (error) {
      setMensaje(error.response?.data?.message || 'Ocurrió un error. Inténtalo nuevamente.');
      return false;
    }
  }

  async function comentar(event) {
    event.preventDefault();
    if (!nuevoComentario.trim()) {
      setErrorComentario('Escribe un comentario antes de enviarlo.');
      return;
    }
    if (await ejecutar(() => agregarComentario(anuncio.id, nuevoComentario.trim()))) {
      setNuevoComentario('');
      setErrorComentario('');
    }
  }

  function descartar() {
    setNuevoComentario('');
    setErrorComentario('');
  }

  function empezarEdicion(comentario) {
    setComentarioEditando(comentario.id);
    setTextoEditado(comentario.texto);
    setMensaje('');
  }

  async function guardarEdicion() {
    if (!textoEditado.trim()) return;
    if (await ejecutar(() => editarComentario(comentarioEditando, textoEditado.trim()))) setComentarioEditando(null);
  }

  async function confirmarEliminarComentario() {
    await ejecutar(() => eliminarComentario(comentarioEliminar.id));
    setComentarioEliminar(null);
  }

  async function confirmarEliminarAnuncio() {
    try {
      const texto = await eliminarAnuncio(anuncio.id);
      // El tablón muestra este mensaje al volver.
      navigate(rutaTablon, { state: { mensaje: texto } });
    } catch (error) {
      setModalEliminar(false);
      setMensaje(error.response?.data?.message || 'No se pudo eliminar el anuncio.');
    }
  }

  return (
    <div className="act-page">
      {modo === 'directiva' ? <BarraClubActividades idClub={id} /> : <BarraClubEstudiante idClub={id} membresia={membresia} />}

      <div className="act-container">
        <article className="act-panel tb-detalle">
          <p className="tb-breadcrumb"><Link to={rutaTablon}>Tablón</Link> · Anuncio</p>

          <div className="tb-card-top">
            <EtiquetaPrioridad prioridad={anuncio.prioridad} />
            {anuncio.fijado && <span className="tb-meta">Fijado</span>}
            {anuncio.visibilidad === 'publica' && <span className="tb-meta">Pública en la ficha</span>}
            <span className="tb-fecha">{fechaConHora(anuncio.fecha)}</span>
          </div>

          <h1>{anuncio.titulo}</h1>
          <p className="tb-autor">Publicado por {anuncio.autor}{anuncio.cargo && ` · ${anuncio.cargo}`}</p>
          <p className="tb-contenido">{anuncio.contenido}</p>

          {esDirectiva && (
            <div className="tb-detalle-acciones">
              <button type="button" className="act-btn act-btn-outline" onClick={() => setModalEditar(true)}>Editar anuncio</button>
              <button type="button" className="act-btn act-btn-danger-outline" onClick={() => setModalEliminar(true)}>Eliminar anuncio</button>
            </div>
          )}

          <hr className="tb-separador" />

          <AvisoTablon mensaje={mensaje} onCerrar={() => setMensaje('')} />

          <h2>Comentarios ({delAnuncio.length})</h2>
          {delAnuncio.length === 0 && <p className="tb-sin-comentarios">Todavía no hay comentarios. Sé el primero en comentar.</p>}

          {delAnuncio.map((comentario) => {
            const esPropio = comentario.propio;
            const editando = comentarioEditando === comentario.id;
            return (
              <div key={comentario.id} className="tb-comentario">
                <span className="tb-avatar">{comentario.iniciales}</span>
                <div className="tb-burbuja">
                  <div className="tb-burbuja-top">
                    <strong>{comentario.autor}</strong>
                    <span className="tb-meta">{tiempoRelativo(comentario.fecha)}{comentario.editado && ' · editado'}</span>
                    {esPropio && !editando && (
                      <span className="tb-acciones">
                        <button type="button" onClick={() => empezarEdicion(comentario)}>Editar</button>
                        <span aria-hidden="true">·</span>
                        <button type="button" onClick={() => { setComentarioEliminar(comentario); setMensaje(''); }}>Eliminar</button>
                      </span>
                    )}
                  </div>
                  {editando ? (
                    <div className="act-field tb-editar">
                      <label htmlFor="tb-editar-comentario" className="tb-sr-only">Editar comentario</label>
                      <textarea id="tb-editar-comentario" rows="2" value={textoEditado} onChange={(e) => setTextoEditado(e.target.value)}
                        aria-invalid={!textoEditado.trim()} />
                      {!textoEditado.trim() && <span className="act-error">El comentario no puede quedar vacío.</span>}
                      <div className="tb-form-botones">
                        <button type="button" className="act-text-button" onClick={() => setComentarioEditando(null)}>Cancelar</button>
                        <button type="button" className="act-btn act-btn-primary" onClick={guardarEdicion} disabled={!textoEditado.trim()}>Guardar</button>
                      </div>
                    </div>
                  ) : (
                    <p>{comentario.texto}</p>
                  )}
                </div>
              </div>
            );
          })}

          <form className="tb-comentario" onSubmit={comentar} noValidate>
            <span className="tb-avatar">{usuario.iniciales}</span>
            <div className="act-field tb-nuevo">
              <label htmlFor="tb-nuevo-comentario" className="tb-sr-only">Nuevo comentario</label>
              <textarea id="tb-nuevo-comentario" rows="3" placeholder="Escribe un comentario..." value={nuevoComentario}
                onChange={(e) => { setNuevoComentario(e.target.value); setErrorComentario(''); }}
                aria-invalid={Boolean(errorComentario)} aria-describedby={errorComentario ? 'tb-error-comentario' : undefined} />
              {errorComentario && <span id="tb-error-comentario" className="act-error">{errorComentario}</span>}
              <div className="tb-form-botones">
                <button type="button" className="act-text-button" onClick={descartar}>Descartar</button>
                <button type="submit" className="act-btn act-btn-primary">Comentar</button>
              </div>
            </div>
          </form>
        </article>
      </div>

      {modalEditar && (
        <ModalAnuncio idClub={id} anuncio={anuncio} onClose={() => setModalEditar(false)}
          onGuardado={(texto) => { setModalEditar(false); setMensaje(texto); }} />
      )}
      {modalEliminar && (
        <ModalEliminar titulo="Eliminar anuncio"
          texto={`Se eliminará «${anuncio.titulo}»${delAnuncio.length > 0 ? ` y sus ${delAnuncio.length} comentarios` : ''}. Esta acción no se puede deshacer.`}
          onClose={() => setModalEliminar(false)} onConfirmar={confirmarEliminarAnuncio} />
      )}
      {comentarioEliminar && (
        <ModalEliminar titulo="Eliminar comentario"
          texto="Tu comentario se eliminará del anuncio. Esta acción no se puede deshacer."
          onClose={() => setComentarioEliminar(null)} onConfirmar={confirmarEliminarComentario} />
      )}
    </div>
  );
}
