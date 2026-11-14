// h5 - desarrollo de la vista 5.1 con tres modalidades y sus confirmaciones.
import React from 'react';
import { Link } from 'react-router-dom';
import { actividadH5, clubH5, cuposH5, datosH5, fechaH5, inscribirH5, inscripcionH5, miembroH5, posicionH5, solicitudH5, validarInscripcionH5 } from './InscripcionesDatos';
import { ComponenteH5, EtiquetaH5, ResumenActividadH5, SolicitudClubH5 } from './ComponentesInscripcion';
import './Inscripciones.css';

class OpcionInscripcion extends ComponenteH5 {
  state = { revision: 0, error: '', solicitud: false };
  confirmar = async modalidad => {
    const r = await inscribirH5(this.props.actividad.id, modalidad);
    this.setState({ error: r.error || '' });
    if (!r.error) this.props.completado();
  };
  render() {
    const a = this.props.actividad;
    const cupos = cuposH5(a);
    const i = inscripcionH5(a.id);
    const exclusiva = !a.admiteNoMiembros && !miembroH5(a.clubId);
    const espera = cupos.disponibles === 0 || cupos.espera > 0;
    const solicitud = solicitudH5(a.clubId);
    const impedimento = a.estado !== 'Publicada' ? 'Esta actividad no está publicada y no admite inscripciones.' : !exclusiva && !i ? validarInscripcionH5(a) : '';
    const tono = exclusiva ? 'red' : espera ? 'teal' : 'purple';
    return <article className={`h5-option h5-option-${tono}`} aria-labelledby={`titulo-${a.id}`}>
      <p className={`h5-eyebrow h5-text-${tono}`}>{exclusiva ? 'Bloqueada por no ser miembro' : espera ? 'Ingreso a lista de espera' : 'Inscripción directa'}</p>
      <h2 id={`titulo-${a.id}`}>{exclusiva ? 'Actividad solo para miembros' : espera ? 'La actividad está llena' : 'Confirma tu inscripción'}</h2>
      <ResumenActividadH5 actividad={a} />
      {!exclusiva && <div className={`h5-capacity h5-capacity-${tono}`}><progress value={cupos.inscritos} max={Math.max(1, Number(a.cupo))} aria-label={`${cupos.inscritos} de ${a.cupo} inscritos`} /><p>{espera ? `${cupos.inscritos} de ${a.cupo} inscritos · ${cupos.espera} en lista de espera.` : `Quedan ${cupos.disponibles} de ${a.cupo} cupos.`}</p></div>}
      {i ? <div className="h5-notice h5-green"><EtiquetaH5 estado={i.estado} posicion={i.estado === 'Lista de espera' ? posicionH5(i) : null} /><p>Ya tienes una inscripción en esta actividad.</p></div>
        : exclusiva ? <div className={`h5-notice h5-${solicitud ? 'amber' : 'red'}`}>{solicitud ? 'Tu solicitud de ingreso está pendiente. Aún no estás inscrita en esta actividad.' : `No perteneces a ${clubH5(a.clubId).nombre}. Solicita tu ingreso al club para poder inscribirte.`}</div>
          : <div className={`h5-notice h5-${espera ? 'teal' : 'green'}`}>{espera ? <>Entrarás a la lista de espera en la <strong>posición {cupos.espera + 1}</strong>. Si alguien cancela, subes automáticamente y te avisamos.</> : 'Hay cupo disponible: quedarás inscrito de inmediato.'}</div>}
      {(this.state.error || impedimento) && <p className="h5-notice h5-red" role="alert">{this.state.error || impedimento}</p>}
      <div className="h5-actions h5-option-actions"><Link className="h5-button h5-secondary" to="/cartelera">{exclusiva || i ? 'Volver' : 'Cancelar'}</Link>
        {i ? <Link className="h5-button" to="/mis-inscripciones">Ver mi inscripción</Link>
          : exclusiva ? <button type="button" className="h5-button" disabled={Boolean(solicitud || impedimento)} onClick={() => this.setState({ solicitud: true })}>{solicitud ? 'Solicitud pendiente' : 'Solicitar ingreso al club'}</button>
            : <button type="button" className={`h5-button ${espera ? 'h5-button-teal' : ''}`} disabled={Boolean(impedimento)} onClick={() => this.confirmar(espera ? 'Lista de espera' : 'Confirmada')}>{espera ? 'Unirme a la lista' : 'Confirmar'}</button>}
      </div>
      {this.state.solicitud && <SolicitudClubH5 actividad={a} cerrar={() => this.setState({ solicitud: false })} completado={() => { this.setState({ solicitud: false }); this.props.completado(); }} />}
    </article>;
  }
}

function ResultadoInscripcion({ actividad, inscripcion }) {
  const espera = inscripcion.estado === 'Lista de espera';
  return <section className={`h5-result h5-result-${espera ? 'teal' : 'green'}`} aria-labelledby={`resultado-${actividad.id}`}>
    <div className={`h5-result-icon h5-${espera ? 'teal' : 'green'}`} aria-hidden="true">{espera ? posicionH5(inscripcion) : '✓'}</div>
    <h2 id={`resultado-${actividad.id}`}>{espera ? 'Estás en lista de espera' : '¡Quedaste inscrito!'}</h2>
    <p>{actividad.titulo} · {fechaH5(actividad.fecha)} · {actividad.hora} · {actividad.lugar}.{espera ? <> Ocupas la <strong>posición {posicionH5(inscripcion)} de {cuposH5(actividad).espera}</strong>. Te avisaremos si se libera un cupo.</> : ' Preséntate 10 minutos antes con tu carné universitario.'}</p>
    {espera && <div className="h5-notice h5-teal">La lista avanza automáticamente ante cada cancelación.</div>}
    <div className="h5-actions h5-centered"><Link className={`h5-button ${espera ? 'h5-button-teal' : ''}`} to="/mis-inscripciones">Ver mis inscripciones</Link><Link className="h5-button h5-outline" to="/cartelera">Volver a la cartelera</Link></div>
  </section>;
}

export default class InscripcionActividadEstudiante extends ComponenteH5 {
  resultado = React.createRef();
  state = { revision: 0, anuncio: '', completada: false };
  enfocarResultado = () => {
    this.setState({ anuncio: 'La operación se completó. Revisa la confirmación.', completada: true }, () => {
      this.resultado.current?.focus();
      this.resultado.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };
  render() {
    // La URL se lee al renderizar esta página de clase; el enrutamiento ya lo realiza React Router.
    const coincidencia = window.location.pathname.match(/^\/actividades\/([^/]+)\/inscripcion\/?$/);
    const ids = coincidencia ? [decodeURIComponent(coincidencia[1])] : [];
    const actividades = ids.map(actividadH5).filter(Boolean);
    if (!datosH5().cargado) return <div className="h5 h5-page"><div className="h5-container"><p>Cargando…</p></div></div>;
    return <div className="h5 h5-page"><div className="h5-container">
      <nav className="h5-breadcrumb" aria-label="Ruta de navegación"><Link to="/estudiante">Inicio</Link><span>·</span><Link to="/cartelera">Cartelera</Link><span>·</span><span>Inscripción</span></nav>
      <div className="h5-page-heading"><div><h1>Inscripción a actividades</h1><p>Confirma tu participación y consulta el estado de tu inscripción.</p></div><Link className="h5-button h5-outline" to="/mis-inscripciones">Mis inscripciones</Link></div>
      {!actividades.length ? <section className="h5-empty"><h2>Actividad no encontrada</h2><p>Busca otra actividad disponible en la cartelera.</p><Link className="h5-button" to="/cartelera">Ir a la cartelera</Link></section>
        : <><div className={`h5-options ${coincidencia ? 'h5-options-single' : ''}`}>{actividades.map(a => !this.state.completada && <OpcionInscripcion key={a.id} actividad={a} completado={this.enfocarResultado} />)}</div>
          <div className="h5-result-grid" ref={this.resultado} tabIndex={-1} aria-label="Confirmaciones"><span className="h5-sr-only" role="status">{this.state.anuncio}</span>
            {this.state.completada && actividades.map(a => { const i = inscripcionH5(a.id); const s = solicitudH5(a.clubId); return i ? <ResultadoInscripcion key={a.id} actividad={a} inscripcion={i} /> : s ? <section key={a.id} className="h5-result h5-result-amber"><div className="h5-result-icon h5-amber" aria-hidden="true">✓</div><h2>¡Solicitud de ingreso enviada!</h2><p>La directiva de <strong>{clubH5(a.clubId).nombre}</strong> revisará tu solicitud.</p><div className="h5-notice h5-amber">Estado: pendiente. Todavía no estás inscrita en «{a.titulo}» ni tienes un cupo reservado.</div><div className="h5-actions h5-centered"><Link className="h5-button" to="/mis-clubes">Ver mis clubes</Link><Link className="h5-button h5-outline" to="/mis-inscripciones">Ver mis inscripciones</Link></div></section> : null; })}
          </div></>}
    </div></div>;
  }
}
