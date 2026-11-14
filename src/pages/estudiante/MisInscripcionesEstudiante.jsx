// h5 - desarrollo de la vista 5.2, filtros y cancelación con confirmación.
import React from 'react';
import { Link } from 'react-router-dom';
import { actividadH5, clubH5, datosH5, esHistoricaH5, fechaH5, inicioH5, posicionH5 } from './InscripcionesDatos';
import { CancelarInscripcionH5, ComponenteH5, EtiquetaH5, FechaTarjetaH5 } from './ComponentesInscripcion';
import './Inscripciones.css';

export default class MisInscripcionesEstudiante extends ComponenteH5 {
  state = { revision: 0, estado: 'Todos', desde: '', hasta: '', cancelar: null, mensaje: '' };
  limpiar = () => this.setState({ estado: 'Todos', desde: '', hasta: '' });
  render() {
    const datos = datosH5();
    if (!datos.cargado) return <div className="h5 h5-page"><div className="h5-container"><p>Cargando…</p></div></div>;
    // h5 - desarrollo del aviso vacío con el total real de actividades próximas.
    const totalProximas = datos.actividades.filter(a => a.estado === 'Publicada' && inicioH5(a) > Date.now()).length;
    const propias = datos.inscripciones.map(i => ({ ...i, actividad: actividadH5(i.actividadId) })).filter(i => i.actividad);
    const proximasTotales = propias.filter(i => !esHistoricaH5(i.actividad, i));
    const confirmadas = proximasTotales.filter(i => i.estado === 'Confirmada').length;
    const enEspera = proximasTotales.filter(i => i.estado === 'Lista de espera').length;
    const rangoInvalido = this.state.desde && this.state.hasta && this.state.desde > this.state.hasta;
    const filtradas = rangoInvalido ? [] : propias.filter(i => (this.state.estado === 'Todos' || i.estado === this.state.estado)
      && (!this.state.desde || i.actividad.fecha >= this.state.desde) && (!this.state.hasta || i.actividad.fecha <= this.state.hasta));
    const proximas = filtradas.filter(i => !esHistoricaH5(i.actividad, i)).sort((a, b) => a.actividad.fecha.localeCompare(b.actividad.fecha));
    const historicas = filtradas.filter(i => esHistoricaH5(i.actividad, i)).sort((a, b) => b.actividad.fecha.localeCompare(a.actividad.fecha));
    const hayFiltros = this.state.estado !== 'Todos' || this.state.desde || this.state.hasta;
    return <div className="h5 h5-page"><div className="h5-container">
      <nav className="h5-breadcrumb" aria-label="Ruta de navegación"><Link to="/estudiante">Inicio</Link><span>·</span><span>Mis inscripciones</span></nav>
      <div className="h5-page-heading"><div><h1>Mis inscripciones</h1><p>{confirmadas} {confirmadas === 1 ? 'confirmada' : 'confirmadas'} · {enEspera} en lista de espera{propias.some(i => esHistoricaH5(i.actividad, i)) ? ' · historial del ciclo anterior disponible' : ''}</p></div></div>
            {this.state.mensaje && <div className="h5-notice h5-green h5-feedback" role="status"><span>{this.state.mensaje}</span><button className="h5-close" type="button" aria-label="Cerrar confirmación" onClick={() => this.setState({ mensaje: '' })}>×</button></div>}
      <form className="h5-filters" onSubmit={e => e.preventDefault()} aria-label="Filtros de inscripciones">
        <label className="h5-field">Estado<select aria-label="Estado" value={this.state.estado} onChange={e => this.setState({ estado: e.target.value })}><option>Todos</option><option>Confirmada</option><option>Lista de espera</option><option>Cancelada</option></select></label>
        <label className="h5-field">Fecha de actividad desde<input type="date" value={this.state.desde} aria-invalid={Boolean(rangoInvalido)} aria-describedby={rangoInvalido ? 'h5-error-fechas' : undefined} onChange={e => this.setState({ desde: e.target.value })} /></label>
        <label className="h5-field">Hasta<input type="date" value={this.state.hasta} aria-invalid={Boolean(rangoInvalido)} aria-describedby={rangoInvalido ? 'h5-error-fechas' : undefined} onChange={e => this.setState({ hasta: e.target.value })} /></label>
        <button className="h5-text-button" type="button" onClick={this.limpiar} disabled={!hayFiltros}>Limpiar filtros</button>
      </form>
      {rangoInvalido && <p id="h5-error-fechas" className="h5-notice h5-red" role="alert">La fecha inicial no puede ser posterior a la fecha final.</p>}
      {proximas.length > 0 && <section aria-labelledby="h5-proximas"><h2 className="h5-section-title" id="h5-proximas">Próximas</h2><div className="h5-enrollments">{proximas.map(i => <article key={i.id} className="h5-enrollment"><FechaTarjetaH5 actividad={i.actividad} /><div className="h5-enrollment-info"><h3><Link to={`/actividades/${i.actividadId}`}>{i.actividad.titulo}</Link></h3><p>{clubH5(i.actividad.clubId).nombre} · {i.actividad.lugar}</p><EtiquetaH5 estado={i.estado} posicion={i.estado === 'Lista de espera' ? posicionH5(i) : null} /></div><button className="h5-text-button h5-cancel-link" type="button" aria-label={`Cancelar inscripción a ${i.actividad.titulo}`} onClick={() => this.setState({ cancelar: i, mensaje: '' })}>Cancelar inscripción</button></article>)}</div></section>}
      {historicas.length > 0 && <section aria-labelledby="h5-historicas"><h2 className="h5-section-title" id="h5-historicas">Históricas</h2><div className="h5-table-wrap"><table className="h5-table"><thead><tr><th scope="col">Actividad</th><th scope="col">Club</th><th scope="col">Fecha</th><th scope="col">Resultado</th></tr></thead><tbody>{historicas.map(i => <tr key={i.id}><th scope="row">{i.actividad.titulo}</th><td>{clubH5(i.actividad.clubId).nombre}</td><td>{fechaH5(i.actividad.fecha)}</td><td><EtiquetaH5 estado={i.estado === 'Cancelada' || i.actividad.estado === 'Cancelada' ? 'Cancelada' : i.asistencia || 'Sin registro'} /></td></tr>)}</tbody></table></div></section>}
      {!rangoInvalido && (!filtradas.length || (!proximas.length && !hayFiltros)) && <section className="h5-empty"><div><h2>{hayFiltros ? 'No hay inscripciones que coincidan' : 'Estado vacío: aún no te inscribes a ninguna actividad'}</h2><p>{hayFiltros ? 'Prueba otro estado o amplía el rango de fechas.' : `Revisa la cartelera: hay ${totalProximas} actividades próximas.`}</p></div>{hayFiltros ? <button className="h5-button" type="button" onClick={this.limpiar}>Limpiar filtros</button> : <Link className="h5-button" to="/cartelera">Ir a la cartelera</Link>}</section>}
      {this.state.cancelar && <CancelarInscripcionH5 inscripcion={this.state.cancelar} cerrar={() => this.setState({ cancelar: null })} completado={mensaje => this.setState({ cancelar: null, mensaje })} />}
    </div></div>;
  }
}
