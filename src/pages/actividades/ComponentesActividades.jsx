import React, { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { normalizarActividad } from './datosActividades';
import { useActividades } from './ActividadesContext';
import './Actividades.css';
// h5 - desarrollo de contadores de cupos compartidos con las inscripciones del estudiante.
import { CupoH5 } from '../estudiante/ComponentesInscripcion';

export function BarraClubActividades({ idClub }) {
  const { clubes } = useActividades();
  const club = clubes[idClub];
  const ruta = `/directiva/club/${idClub}`;
  return <div className="act-club-nav">
    <span className="act-avatar">{club.iniciales}</span><strong>{club.nombre}</strong>
    <nav aria-label="Navegación del club">
      <Link to={ruta}>Perfil</Link><Link to={`${ruta}#imagenes`}>Imágenes</Link><Link to={`${ruta}#ingreso`}>Ingreso</Link>
      <Link to={`${ruta}/solicitudes`}>Solicitudes</Link><Link to={`${ruta}/miembros`}>Miembros</Link>
      <NavLink to={`${ruta}/actividades`}>Actividades</NavLink><NavLink to={`${ruta}/tablon`}>Tablón</NavLink>
    </nav>
    <a className="act-public-link" href={`/visitante/clubes/${idClub}`}>Ver ficha pública</a>
  </div>;
}

export function EstadoActividad({ estado }) {
  return <span className={`act-estado act-estado-${normalizarActividad(estado).replaceAll(' ', '-')}`}>{estado}</span>;
}

export function FechaActividad({ actividad, compacta = false }) {
  const meses = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const [, mes, dia] = actividad.fecha.split('-');
  return <div className={`act-fecha${compacta ? ' act-fecha-compacta' : ''}`}>
    <span>{meses[Number(mes) - 1] || 'MES'}</span><strong>{dia || '--'}</strong>{!compacta && <small>{actividad.hora || '--:--'}</small>}
  </div>;
}

export function PortadaActividad({ actividad, texto = 'portada', className = '' }) {
  return <div className={`act-portada ${className}`}>
    {actividad.imagen ? <img src={actividad.imagen} alt={`Portada de ${actividad.titulo}`} /> : <span>{texto}</span>}
  </div>;
}

// h5 - desarrollo de la actualización de cupos en la cartelera al inscribirse o cancelar.
export function CupoActividad({ actividad, detalle = false, previa = false }) {
  return <CupoH5 actividad={actividad} detalle={detalle} previa={previa} />;
}

export function TarjetaActividad({ actividad, ruta, previa = false }) {
  const { clubes } = useActividades();
  const contenido = <>
    <PortadaActividad actividad={actividad} texto={previa ? 'portada de la actividad' : 'portada'} />
    <div className="act-card-body"><FechaActividad actividad={actividad} /><div className="act-card-info">
      <h3>{actividad.titulo || 'Título de la actividad'}</h3>
      <p>{clubes[actividad.clubId]?.nombre} · {actividad.lugar || 'Lugar por definir'}</p>
      <CupoActividad actividad={actividad} previa={previa} />
      {!previa && <EstadoActividad estado={actividad.estado} />}
    </div></div>
  </>;
  return ruta ? <Link className="act-card" to={ruta}>{contenido}</Link> : <div className="act-card">{contenido}</div>;
}

export function ModalActividad({ titulo, onClose, children, peligro = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const anterior = document.activeElement;
    dialog.showModal();
    return () => { dialog.close(); anterior?.focus(); };
  }, []);
  return <dialog ref={ref} className={`act-modal act-page${peligro ? ' act-modal-peligro' : ''}`} aria-labelledby="act-modal-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <h2 id="act-modal-title">{titulo}</h2>{children}
  </dialog>;
}

export function ActividadNoEncontrada({ ruta = '/cartelera' }) {
  return <div className="act-page act-container"><section className="act-panel act-empty"><h1>Actividad no encontrada</h1><p>La actividad que buscas no está disponible.</p><Link className="act-btn act-btn-primary" to={ruta}>Volver a las actividades</Link></section></div>;
}
