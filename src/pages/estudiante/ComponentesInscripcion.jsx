// h5 - desarrollo de componentes de clase y elementos compartidos para las vistas 5.1 y 5.2.
import React from 'react';
import { Link } from 'react-router-dom';
import { actividadH5, cancelarH5, clubH5, cuposH5, datosH5, escucharH5, fechaH5, inicioH5,
  inscripcionH5, miembroH5, motivoNoCancelarH5, posicionH5, solicitarClubH5, solicitudH5 } from './InscripcionesDatos';
import './Inscripciones.css';

export class ComponenteH5 extends React.Component {
  state = { revision: 0 };
  componentDidMount() {
    this.dejarDeEscuchar = escucharH5(() => this.setState(s => ({ revision: (s.revision || 0) + 1 })));
    datosH5(); // si todavía no se cargaron, se piden a la API
  }
  componentWillUnmount() { this.dejarDeEscuchar?.(); }
}

export class ModalH5 extends React.Component {
  dialogo = React.createRef();
  componentDidMount() {
    this.focoAnterior = document.activeElement;
    this.dialogo.current.showModal();
  }
  componentWillUnmount() {
    this.dialogo.current?.close();
    if (this.focoAnterior?.isConnected) this.focoAnterior.focus();
  }
  render() {
    return <dialog ref={this.dialogo} className="h5 h5-modal" aria-labelledby="h5-dialog-title"
      onCancel={e => { e.preventDefault(); this.props.cerrar(); }}>
      <div className="h5-modal-heading"><h2 id="h5-dialog-title">{this.props.titulo}</h2><button type="button" className="h5-close" aria-label="Cerrar ventana" onClick={this.props.cerrar}>×</button></div>
      {this.props.children}
    </dialog>;
  }
}

export function EtiquetaH5({ estado, posicion }) {
  const clase = estado === 'Confirmada' || estado === 'Asistió' ? 'green' : estado === 'Lista de espera' ? 'teal' : estado === 'Pendiente' ? 'amber' : 'red';
  return <span className={`h5-badge h5-${clase}`}>{estado}{posicion ? ` · pos. ${posicion}` : ''}</span>;
}

export function ResumenActividadH5({ actividad }) {
  return <div className="h5-activity-summary"><strong>{actividad.titulo}</strong><p>{clubH5(actividad.clubId).nombre} · {fechaH5(actividad.fecha)} · {actividad.hora}{actividad.horaFin && ` — ${actividad.horaFin}`}</p><p>{actividad.lugar}</p></div>;
}

export function FechaTarjetaH5({ actividad }) {
  const [, mes, dia] = actividad.fecha.split('-');
  const meses = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  return <div className="h5-date-tile"><span>{meses[Number(mes) - 1]}</span><strong>{dia}</strong><small>{actividad.hora}</small></div>;
}

export class CupoH5 extends ComponenteH5 {
  render() {
    const { actividad, detalle = false, previa = false } = this.props;
    const datos = previa || !actividadH5(actividad.id) ? { inscritos: actividad.inscritos || 0, espera: actividad.espera || 0 } : cuposH5(actividad);
    return <div className="act-cupo">
      <progress className={datos.inscritos >= actividad.cupo ? 'act-cupo-lleno' : ''} value={datos.inscritos} max={Math.max(1, Number(actividad.cupo))} aria-label={`${datos.inscritos} de ${actividad.cupo || 0} inscritos`} />
      <span>{datos.inscritos} de {actividad.cupo || 0}{datos.espera ? ` · ${datos.espera} en lista de espera` : ' inscritos'}{detalle && datos.inscritos < actividad.cupo && ` · quedan ${actividad.cupo - datos.inscritos} cupos`}</span>
    </div>;
  }
}

export class CancelarInscripcionH5 extends React.Component {
  state = { error: '' };
  confirmar = async () => {
    const resultado = await cancelarH5(this.props.inscripcion.id);
    if (resultado.error) this.setState({ error: resultado.error });
    else this.props.completado(resultado.mensaje);
  };
  render() {
    const i = this.props.inscripcion;
    const actividad = actividadH5(i.actividadId);
    const impedimento = motivoNoCancelarH5(i);
    return <ModalH5 titulo={i.estado === 'Lista de espera' ? 'Salir de la lista de espera' : 'Cancelar inscripción'} cerrar={this.props.cerrar}>
      <ResumenActividadH5 actividad={actividad} />
      <p>{i.estado === 'Lista de espera' ? 'Si confirmas, dejarás tu posición en la lista. Las demás personas avanzarán.' : 'Si confirmas, liberarás tu cupo para la primera persona elegible en la lista de espera.'}</p>
      <p className="h5-help">Puedes cancelar hasta 24 horas antes del inicio.</p>
      {(this.state.error || impedimento) && <p className="h5-notice h5-red" role="alert">{this.state.error || impedimento}</p>}
      <div className="h5-actions"><button type="button" className="h5-button h5-secondary" onClick={this.props.cerrar}>Volver</button><button type="button" className="h5-button h5-danger" disabled={Boolean(impedimento)} onClick={this.confirmar}>Confirmar cancelación</button></div>
    </ModalH5>;
  }
}

export class SolicitudClubH5 extends React.Component {
  state = { mensaje: '', error: '' };
  enviar = async e => {
    e.preventDefault();
    const resultado = await solicitarClubH5(this.props.actividad.clubId, this.state.mensaje);
    if (resultado.error) this.setState({ error: resultado.error });
    else this.props.completado();
  };
  render() {
    return <ModalH5 titulo="Confirmar solicitud de ingreso" cerrar={this.props.cerrar}>
      <form onSubmit={this.enviar}>
        <p>Solicitarás ingresar a <strong>{clubH5(this.props.actividad.clubId).nombre}</strong>. La directiva revisará tu solicitud.</p>
        <div className="h5-notice h5-amber">Esta solicitud no reserva un cupo en la actividad. Cuando tu membresía esté aprobada, podrás intentar inscribirte.</div>
        <label className="h5-field">Mensaje de presentación <span className="h5-help">(opcional)</span><textarea rows="4" maxLength={300} value={this.state.mensaje} onChange={e => this.setState({ mensaje: e.target.value })} placeholder="Cuéntales por qué te interesa formar parte del club…" /></label>
        <p className="h5-help h5-counter">{this.state.mensaje.length}/300 caracteres</p>
        {this.state.error && <p role="alert" className="h5-notice h5-red">{this.state.error}</p>}
        <div className="h5-actions"><button type="button" className="h5-button h5-secondary" onClick={this.props.cerrar}>Volver</button><button type="submit" className="h5-button">Confirmar solicitud</button></div>
      </form>
    </ModalH5>;
  }
}

export class PanelInscripcionH5 extends ComponenteH5 {
  state = { revision: 0, cancelar: false, mensaje: '' };

  enlaceInscripcion(ruta, className, texto) {
    return this.props.base
      ? <a className={className} href={ruta}>{texto}</a>
      : <Link className={className} to={ruta}>{texto}</Link>;
  }

  renderCapacidad(actividad, cupos, llena) {
    const total = actividad.cupo || 0;
    const detalle = llena
      ? `${cupos.espera} ${cupos.espera === 1 ? 'persona' : 'personas'} en lista de espera`
      : cupos.disponibles === 1 ? 'queda 1 cupo' : `quedan ${cupos.disponibles} cupos`;
    return <div className={`h5-capacity${llena ? ' h5-capacity-teal' : ''}`}>
      <progress value={cupos.inscritos} max={Math.max(1, Number(actividad.cupo))} aria-label={`${cupos.inscritos} de ${total} inscritos`} />
      <p>{cupos.inscritos} de {total} inscritos · {detalle}</p>
    </div>;
  }

  renderEstado(actividad, visitante, base, i, solicitud, cupos) {
    const ruta = `/actividades/${encodeURIComponent(actividad.id)}/inscripcion`;
    const exclusiva = !actividad.admiteNoMiembros && !miembroH5(actividad.clubId);
    const cupoLleno = cupos.disponibles === 0 || cupos.espera > 0;
    const yaInicio = Boolean(actividad.fecha) && inicioH5(actividad) <= Date.now();

    if (actividad.estado !== 'Publicada') {
      const cancelada = actividad.estado === 'Cancelada';
      const descripcion = cancelada
        ? `La directiva canceló esta actividad${actividad.fechaCancelacion ? ` el ${fechaH5(actividad.fechaCancelacion)}` : ''}.${actividad.motivoCancelacion ? ` Motivo: ${actividad.motivoCancelacion}` : ''}`
        : `Esta actividad está ${actividad.estado.toLowerCase()} y no admite nuevas inscripciones.`;
      return {
        variante: 'h5-block h5-block-red',
        contenido: <>
          <p className="h5-eyebrow h5-text-red">{cancelada ? 'Actividad cancelada' : `Actividad ${actividad.estado.toLowerCase()}`}</p>
          <p className="h5-block-text">{descripcion}</p>
          <Link to={`${base}/cartelera`} className="h5-button h5-wide h5-button-danger-outline">Ver otras actividades</Link>
        </>
      };
    }

    if (visitante) {
      return {
        variante: 'h5-block h5-block-neutral',
        contenido: <>
          <p className="h5-eyebrow h5-text-muted">Visitante sin sesión</p>
          <p className="h5-block-text">Para inscribirte necesitas iniciar sesión con tu correo institucional.</p>
          <div className="h5-block-actions">
            <a href="/login" className="h5-button">Iniciar sesión</a>
            <a href="/registro" className="h5-button h5-outline">Crear cuenta</a>
          </div>
        </>
      };
    }

    if (i) {
      const enEspera = i.estado === 'Lista de espera';
      return {
        variante: `h5-block ${enEspera ? 'h5-block-teal' : 'h5-block-green'}`,
        contenido: <>
          <p className={`h5-eyebrow ${enEspera ? 'h5-text-teal' : 'h5-text-green'}`}>{enEspera ? 'En lista de espera' : 'Ya estás inscrito'}</p>
          <p className="h5-block-text">
            {enEspera
              ? `Ocupas la posición ${posicionH5(i)} de ${cupos.espera}. Si se libera un cupo, avanzarás automáticamente.`
              : `${i.fechaInscripcion ? `Inscrito desde el ${fechaH5(i.fechaInscripcion)}. ` : ''}Preséntate 10 minutos antes con tu carné universitario.`}
          </p>
          <button className="h5-button h5-wide h5-button-danger-outline" type="button" onClick={() => this.setState({ cancelar: true })}>
            {enEspera ? 'Salir de la lista de espera' : 'Cancelar mi inscripción'}
          </button>
        </>
      };
    }

    if (yaInicio) {
      return {
        variante: 'h5-block h5-block-red',
        contenido: <>
          <p className="h5-eyebrow h5-text-red">Inscripciones cerradas</p>
          <p className="h5-block-text">La actividad ya comenzó y no admite nuevas inscripciones.</p>
          <Link to={`${base}/cartelera`} className="h5-button h5-wide h5-button-danger-outline">Ver otras actividades</Link>
        </>
      };
    }

    if (exclusiva) {
      const texto = solicitud ? 'Ver solicitud pendiente' : 'Consultar inscripción';
      return {
        variante: '',
        contenido: <>
          <h2>Inscripción</h2>
          <CupoH5 actividad={actividad} detalle />
          <p className="h5-notice h5-red">{solicitud ? 'Actividad exclusiva para miembros del club. Tu solicitud de ingreso está pendiente.' : 'Actividad exclusiva para miembros del club.'}</p>
          {this.enlaceInscripcion(ruta, 'h5-button h5-wide', texto)}
          <p className="h5-help">Puedes cancelar tu inscripción hasta 24 horas antes de la actividad.</p>
        </>
      };
    }

    if (cupoLleno) {
      return {
        variante: 'h5-block h5-block-teal',
        contenido: <>
          <p className="h5-eyebrow h5-text-teal">Cupo lleno con lista de espera</p>
          {this.renderCapacidad(actividad, cupos, true)}
          {this.enlaceInscripcion(ruta, 'h5-button h5-button-teal h5-wide', 'Unirme a la lista de espera')}
        </>
      };
    }

    return {
      variante: '',
      contenido: <>
        <h2>Inscripción</h2>
        {this.renderCapacidad(actividad, cupos, false)}
        {this.enlaceInscripcion(ruta, 'h5-button h5-wide', 'Inscribirme')}
        <p className="h5-help">Puedes cancelar tu inscripción hasta 24 horas antes de la actividad.</p>
      </>
    };
  }

  render() {
    const { actividad, visitante, base = '' } = this.props;
    const i = inscripcionH5(actividad.id);
    const solicitud = solicitudH5(actividad.clubId);
    const cupos = cuposH5(actividad);
    const { variante, contenido } = this.renderEstado(actividad, visitante, base, i, solicitud, cupos);

    return <section className={`act-panel act-registration h5${variante ? ` ${variante}` : ''}`}>
      {contenido}
      {this.state.mensaje && <p className="h5-notice h5-green h5-block-feedback" role="status">{this.state.mensaje}</p>}
      {this.state.cancelar && i && <CancelarInscripcionH5 inscripcion={i} cerrar={() => this.setState({ cancelar: false })} completado={mensaje => this.setState({ cancelar: false, mensaje })} />}
    </section>;
  }
}
