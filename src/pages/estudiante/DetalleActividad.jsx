import React from 'react';
// h5 - desarrollo del acceso al flujo de inscripción desde el detalle existente.
import { PanelInscripcionH5 } from './ComponentesInscripcion';
import { Link, useParams } from 'react-router-dom';
import { useActividades } from '../actividades/ActividadesContext';
import { fechaActividad } from '../actividades/datosActividades';
import { ActividadNoEncontrada, EstadoActividad, FechaActividad, PortadaActividad } from '../actividades/ComponentesActividades';

export default function DetalleActividad({ base = '', visitante = false }) {
  const { actividadId } = useParams();
  const { actividades } = useActividades();
  const actividad = actividades.find((item) => item.id === actividadId && item.estado !== 'Borrador');
  if (!actividad) return <ActividadNoEncontrada ruta={`${base}/cartelera`} />;
  return <ContenidoDetalle key={actividadId} actividad={actividad} base={base} visitante={visitante} />;
}

function ContenidoDetalle({ actividad, base, visitante }) {
  // h5 - desarrollo de la conexión del detalle con los paneles de inscripción de clase.
  const { actividades, clubes } = useActividades();
  const club = clubes[actividad.clubId];
  const otras = actividades.filter((item) => item.id !== actividad.id && item.clubId === actividad.clubId && item.estado === 'Publicada').slice(0, 3);

  return <div className="act-page act-detail">
    <PortadaActividad actividad={actividad} className="act-detail-cover" texto="portada de la actividad 1920×220" />
    <div className="act-container act-detail-grid"><article>
      <p className="act-breadcrumb"><Link to={`${base}/cartelera`}>Cartelera</Link> · {club.nombre} · {actividad.tipo}</p>
      <EstadoActividad estado={actividad.estado} /><h1>{actividad.titulo}</h1>
      <div className="act-organizer"><span className="act-avatar">{club.iniciales}</span><div><strong>{club.nombre}</strong><a href={`/visitante/clubes/${actividad.clubId}`}>Ver ficha del club →</a></div></div>
      {actividad.descripcion && <p className="act-description">{actividad.descripcion}</p>}
      <div className="act-detail-facts"><div className="act-panel"><span>Fecha</span><strong>{fechaActividad(actividad.fecha)}</strong><p>{actividad.hora}{actividad.horaFin && ` — ${actividad.horaFin}`}</p></div><div className="act-panel"><span>Lugar</span><strong>{actividad.lugar}</strong>{actividad.detalleLugar && <p>{actividad.detalleLugar}</p>}</div><div className="act-panel"><span>Tipo</span><strong>{actividad.tipo}</strong><p>{actividad.admiteNoMiembros ? 'Abierto a no miembros' : 'Solo miembros del club'}</p></div></div>
    </article><aside className="act-detail-aside">
      {/* // h5 - desarrollo de cupos, acceso a inscripción y cancelación desde el detalle. */}
      <PanelInscripcionH5 actividad={actividad} visitante={visitante} base={base} />
      <section className="act-panel act-related"><h2>Otras actividades del club</h2>{otras.length ? otras.map((item) => <Link key={item.id} to={`${base}/actividades/${item.id}`}><FechaActividad actividad={item} compacta /><div><strong>{item.titulo}</strong><span>{item.lugar}</span></div></Link>) : <p>No hay otras actividades publicadas de este club.</p>}</section>
    </aside></div>

  </div>;
}
