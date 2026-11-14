import React, { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useActividades, mensajeDeError } from '../actividades/ActividadesContext';
import { fechaActividad } from '../actividades/datosActividades';
import { ActividadNoEncontrada, BarraClubActividades, EstadoActividad, ModalActividad } from '../actividades/ComponentesActividades';

export default function ActividadesClubDirectiva() {
  const { id } = useParams();
  const { state } = useLocation();
  const { actividades, clubes, eliminarActividad, duplicarActividad } = useActividades();
  const [estado, setEstado] = useState('todos');
  const [periodo, setPeriodo] = useState(state?.periodo || 'todos');
  const [aviso, setAviso] = useState(state?.mensaje || '');
  const [porEliminar, setPorEliminar] = useState(null);
  const [errorAccion, setErrorAccion] = useState('');
  if (!clubes[id]) return <ActividadNoEncontrada ruta="/directiva/mis-clubes" />;
  const ruta = `/directiva/club/${id}/actividades`;

  // HU-4: duplicar una actividad como nuevo borrador
  async function duplicar(actividad) {
    try {
      setAviso(await duplicarActividad(actividad.id));
      setErrorAccion('');
    } catch (error) {
      setErrorAccion(mensajeDeError(error, 'No se pudo duplicar la actividad.'));
    }
  }

  // HU-4: eliminar (el servidor solo lo permite en borradores o actividades sin inscritos)
  async function confirmarEliminar() {
    try {
      setAviso(await eliminarActividad(porEliminar.id));
      setErrorAccion('');
    } catch (error) {
      setErrorAccion(mensajeDeError(error, 'No se pudo eliminar la actividad.'));
    }
    setPorEliminar(null);
  }
  const delClub = actividades.filter((actividad) => actividad.clubId === id);
  // El ciclo del documento es 2026-2; no depende de la fecha del equipo.
  const delPeriodo = delClub.filter((actividad) => periodo === 'todos' || !actividad.fecha || (actividad.fecha >= '2026-08-01' && actividad.fecha <= '2026-12-31'));
  const visibles = delPeriodo.filter((actividad) => estado === 'todos' || actividad.estado === estado);
  const estados = [['Publicada', 'Publicadas'], ['Borrador', 'Borradores'], ['Cerrada', 'Cerradas'], ['Cancelada', 'Canceladas']];
  const disponibles = delPeriodo.filter((actividad) => actividad.estado === 'Publicada' && actividad.inscritos < actividad.cupo).length;
  return <div className="act-page">
    <BarraClubActividades idClub={id} />
    <div className="act-container">
      <div className="act-heading">
        <div><h1>Actividades del club</h1><p>{delPeriodo.length} actividades {periodo === 'ciclo' ? 'este ciclo' : 'en total'} · {disponibles} publicadas con cupo disponible</p></div>
        <div className="act-tools">
          <select aria-label="Estado de actividad" value={estado} onChange={(event) => setEstado(event.target.value)}><option value="todos">Estado: todos</option>{estados.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}</select>
          <select aria-label="Periodo" value={periodo} onChange={(event) => setPeriodo(event.target.value)}><option value="ciclo">Periodo: este ciclo</option><option value="todos">Todos los periodos</option></select>
          <Link className="act-btn act-btn-primary" to={`${ruta}/nueva`}>Nueva actividad</Link>
        </div>
      </div>
      {errorAccion && <p className="act-error" role="alert">{errorAccion}</p>}
      {aviso && <div className="act-notice" role="status">{aviso}<button type="button" onClick={() => setAviso('')} aria-label="Cerrar aviso">×</button></div>}
      <div className="act-stats">{estados.map(([valor, texto]) => <div className="act-panel" key={valor}><span>{texto}</span><strong className={`act-number-${valor.toLowerCase()}`}>{delPeriodo.filter((actividad) => actividad.estado === valor).length}</strong></div>)}</div>
      {visibles.length > 0 ? <div className="act-table-wrap"><table className="act-table">
        <thead><tr><th>Actividad</th><th>Fecha y hora</th><th>Lugar</th><th>Cupo</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>{visibles.map((actividad) => <tr key={actividad.id}>
          <td><strong>{actividad.titulo}</strong></td><td>{fechaActividad(actividad.fecha)} {actividad.hora}</td><td>{actividad.lugar}</td><td>{actividad.inscritos} / {actividad.cupo}</td>
          <td><EstadoActividad estado={actividad.estado} /></td>
          <td><div className="act-row-actions"><Link to={`${ruta}/${actividad.id}/editar`}>Editar</Link><Link to={`${ruta}/${actividad.id}/inscritos`}>Inscritos</Link><Link to={`${ruta}/${actividad.id}/asistencia`}>Asistencia</Link><button type="button" onClick={() => duplicar(actividad)}>Duplicar</button><button type="button" onClick={() => setPorEliminar(actividad)}>Eliminar</button></div></td>
        </tr>)}</tbody>
      </table></div> : <section className="act-empty">
        <div><h2>{delClub.length === 0 ? 'Este club aún no convoca actividades' : 'No hay actividades con estos filtros'}</h2><p>{delClub.length === 0 ? 'Crea la primera actividad con fecha, lugar y cupo para que aparezca en la cartelera.' : 'Prueba con otro estado o periodo.'}</p></div>
        {delClub.length === 0 ? <Link className="act-btn act-btn-primary" to={`${ruta}/nueva`}>Crear la primera actividad</Link> : <button className="act-btn act-btn-outline" onClick={() => { setEstado('todos'); setPeriodo('todos'); }}>Limpiar filtros</button>}
      </section>}
    </div>
    {porEliminar && <ModalActividad titulo="Eliminar actividad" peligro onClose={() => setPorEliminar(null)}>
      <p>Se eliminará «{porEliminar.titulo}». Esta acción no se puede deshacer.</p>
      <div className="act-modal-actions"><button type="button" className="act-btn" onClick={() => setPorEliminar(null)}>Volver</button><button type="button" className="act-btn act-btn-danger" onClick={confirmarEliminar}>Eliminar</button></div>
    </ModalActividad>}
  </div>;
}
