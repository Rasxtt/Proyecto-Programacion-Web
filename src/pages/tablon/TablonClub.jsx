// HU6 - Vista 6.1: tablón del club.
// La usan el estudiante miembro y la directiva; la directiva ve además "Nuevo anuncio", "Editar" y "Eliminar".
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useActividades } from '../actividades/ActividadesContext';
import { BarraClubActividades, FechaActividad } from '../actividades/ComponentesActividades';
import { useTablon } from './TablonContext';
import { fechaCorta, ordenarAnuncios } from './datosTablon';
import { AvisoTablon, BarraClubEstudiante, EtiquetaPrioridad, ModalAnuncio, ModalEliminar } from './ComponentesTablon';

export default function TablonClub({ modo = 'estudiante' }) {
  const { id } = useParams();
  const location = useLocation();
  const { tablon, anuncios, comentarios, cargarTablon, eliminarAnuncio } = useTablon();
  const { actividades, clubes } = useActividades();

  const [filtro, setFiltro] = useState('todos');
  const [modalNuevo, setModalNuevo] = useState(false);
  const [anuncioEditar, setAnuncioEditar] = useState(null);
  const [anuncioEliminar, setAnuncioEliminar] = useState(null);
  // Si se llega desde el detalle después de eliminar un anuncio, se muestra su mensaje.
  const [mensaje, setMensaje] = useState(location.state?.mensaje || '');
  const [error, setError] = useState('');

  // Se carga el tablón del club desde la API
  useEffect(() => {
    cargarTablon(id).catch((error) => setError(error.response?.data?.message || 'No se pudo cargar el tablón.'));
  }, [id]);

  const club = clubes[id];
  if (!club) {
    return (
      <div className="act-page act-container">
        <section className="act-panel tb-vacio">
          <h1>Club no encontrado</h1>
          <p>El club que buscas no existe.</p>
        </section>
      </div>
    );
  }

  if (error) return <div className="act-page act-container"><p className="act-error" role="alert">{error}</p></div>;
  if (!tablon.cargado || tablon.slug !== id) return <div className="act-page act-container"><p>Cargando…</p></div>;

  // Los permisos los decide el servidor: miembro (puedeVer) y directiva (esDirectiva)
  const esDirectiva = modo === 'directiva' && tablon.esDirectiva;
  const membresia = tablon.membresia;
  const puedeVer = tablon.puedeVer;
  const rutaAnuncios = esDirectiva ? `/directiva/club/${id}/tablon` : `/clubes/${id}/tablon`;
  const rutaActividades = esDirectiva ? '/directiva/actividades' : '/actividades';

  const delClub = ordenarAnuncios(anuncios.filter((anuncio) => anuncio.clubId === id));
  const filtrados = delClub.filter((anuncio) => filtro === 'todos' || anuncio.prioridad === filtro);

  const proximas = actividades
    .filter((actividad) => actividad.clubId === id && actividad.estado === 'Publicada')
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, 3);

  function contarComentarios(anuncioId) {
    return comentarios.filter((comentario) => comentario.anuncioId === anuncioId).length;
  }

  async function confirmarEliminar() {
    try {
      setMensaje(await eliminarAnuncio(anuncioEliminar.id));
    } catch (error) {
      setMensaje(error.response?.data?.message || 'No se pudo eliminar el anuncio.');
    }
    setAnuncioEliminar(null);
  }

  return (
    <div className="act-page">
      {modo === 'directiva' ? <BarraClubActividades idClub={id} /> : <BarraClubEstudiante idClub={id} membresia={membresia} />}

      <div className="act-container tb-grid">
        <section>
          <div className="act-heading tb-heading">
            <div>
              <h1>Tablón del club</h1>
              <p>Visible solo para los {tablon.miembros} miembros del club.</p>
            </div>
            {puedeVer && (
              <div className="act-tools">
                <select aria-label="Filtrar por prioridad" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                  <option value="todos">Filtrar: todos</option>
                  <option value="alta">Prioridad alta</option>
                  <option value="media">Prioridad media</option>
                  <option value="informativo">Informativo</option>
                </select>
                {esDirectiva && (
                  <button type="button" className="act-btn act-btn-primary" onClick={() => { setModalNuevo(true); setMensaje(''); }}>
                    Nuevo anuncio
                  </button>
                )}
              </div>
            )}
          </div>

          <AvisoTablon mensaje={mensaje} onCerrar={() => setMensaje('')} />

          {/* Estudiante que no es miembro: no puede ver el tablón */}
          {!puedeVer && (
            <section className="tb-sin-acceso">
              <span className="tb-icono">!</span>
              <h2>El tablón es solo para miembros</h2>
              <p>Solicita tu ingreso al {club.nombre} para ver los anuncios.</p>
              <Link className="act-btn act-btn-primary" to={`/clubes/${id}`}>Solicitar ingreso</Link>
            </section>
          )}

          {/* Estado vacío: el club todavía no tiene anuncios */}
          {puedeVer && delClub.length === 0 && (
            <section className="act-panel tb-vacio">
              <span className="tb-icono">+</span>
              <h2>El tablón está vacío</h2>
              <p>La directiva aún no publica anuncios para los miembros.</p>
              {esDirectiva && <button type="button" className="act-btn act-btn-primary" onClick={() => setModalNuevo(true)}>Publicar el primer anuncio</button>}
            </section>
          )}

          {/* Hay anuncios, pero ninguno con la prioridad elegida */}
          {puedeVer && delClub.length > 0 && filtrados.length === 0 && (
            <section className="act-panel tb-vacio">
              <h2>No hay anuncios con esa prioridad</h2>
              <p>Prueba con otra prioridad o quita el filtro.</p>
              <button type="button" className="act-btn" onClick={() => setFiltro('todos')}>Ver todos</button>
            </section>
          )}

          {puedeVer && filtrados.map((anuncio) => (
            <article key={anuncio.id} className={`tb-card${anuncio.fijado ? ' tb-card-fijada' : ''}`}>
              <div className="tb-card-top">
                <EtiquetaPrioridad prioridad={anuncio.prioridad} />
                {anuncio.fijado && <span className="tb-meta">Fijado</span>}
                {anuncio.visibilidad === 'publica' && <span className="tb-meta">Pública en la ficha</span>}
                <span className="tb-fecha">{fechaCorta(anuncio.fecha)}</span>
              </div>
              <h3>{anuncio.titulo}</h3>
              <p className="tb-resumen">{anuncio.contenido}</p>
              <div className="tb-card-pie">
                <Link to={`${rutaAnuncios}/${anuncio.id}`}>Ver anuncio</Link>
                <span className="tb-contador">{contarComentarios(anuncio.id)} comentarios</span>
                <span className="tb-meta">Publicado por {anuncio.autor}</span>
                {esDirectiva && (
                  <span className="tb-acciones">
                    <button type="button" onClick={() => { setAnuncioEditar(anuncio); setMensaje(''); }}>Editar</button>
                    <span aria-hidden="true">·</span>
                    <button type="button" onClick={() => { setAnuncioEliminar(anuncio); setMensaje(''); }}>Eliminar</button>
                  </span>
                )}
              </div>
            </article>
          ))}
        </section>

        <aside>
          <section className="act-panel tb-proximas">
            <h2>Próximas actividades del club</h2>
            {proximas.length > 0 ? proximas.map((actividad) => (
              <Link key={actividad.id} to={`${rutaActividades}/${actividad.id}`} className="tb-actividad">
                <FechaActividad actividad={actividad} compacta />
                <div>
                  <strong>{actividad.titulo}</strong>
                  <span>{actividad.lugar}</span>
                </div>
              </Link>
            )) : <p>El club no tiene actividades publicadas por ahora.</p>}
          </section>
        </aside>
      </div>

      {modalNuevo && (
        <ModalAnuncio idClub={id} onClose={() => setModalNuevo(false)}
          onGuardado={(texto) => { setModalNuevo(false); setMensaje(texto); }} />
      )}
      {anuncioEditar && (
        <ModalAnuncio idClub={id} anuncio={anuncioEditar} onClose={() => setAnuncioEditar(null)}
          onGuardado={(texto) => { setAnuncioEditar(null); setMensaje(texto); }} />
      )}
      {anuncioEliminar && (
        <ModalEliminar titulo="Eliminar anuncio"
          texto={`Se eliminará «${anuncioEliminar.titulo}»${contarComentarios(anuncioEliminar.id) > 0 ? ` y sus ${contarComentarios(anuncioEliminar.id)} comentarios` : ''}. Esta acción no se puede deshacer.`}
          onClose={() => setAnuncioEliminar(null)} onConfirmar={confirmarEliminar} />
      )}
    </div>
  );
}
