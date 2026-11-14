import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useActividades, mensajeDeError } from '../actividades/ActividadesContext';
import { descripcionArduino, fechaActividad, tiposActividades, validarActividad } from '../actividades/datosActividades';
import { ActividadNoEncontrada, BarraClubActividades, EstadoActividad, ModalActividad, TarjetaActividad } from '../actividades/ComponentesActividades';

export default function FormularioActividadDirectiva() {
  const { id, actividadId } = useParams();
  const { actividades, clubes } = useActividades();
  const existente = actividades.find((actividad) => actividad.id === actividadId && actividad.clubId === id);
  if (!clubes[id] || (actividadId && !existente)) return <ActividadNoEncontrada ruta={`/directiva/club/${id}/actividades`} />;
  return <FormularioActividad key={`${id}-${actividadId || 'nueva'}`} idClub={id} existente={existente} />;
}

function FormularioActividad({ idClub, existente }) {
  const navigate = useNavigate();
  const { guardarActividad } = useActividades();
  const ruta = `/directiva/club/${idClub}/actividades`;
  const [datos, setDatos] = useState(() => existente ? { ...existente } : {
    id: '', clubId: idClub, titulo: '', descripcion: '', tipo: 'Taller', fecha: '', hora: '', horaFin: '',
    lugar: '', cupo: 25, admiteNoMiembros: true, imagen: '', inscritos: 0, espera: 0, estado: 'Borrador'
  });
  const [errores, setErrores] = useState({});
  const [modal, setModal] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [errorMotivo, setErrorMotivo] = useState('');
  const [errorImagen, setErrorImagen] = useState('');
  const [errorServidor, setErrorServidor] = useState('');
  const [cargandoImagen, setCargandoImagen] = useState(false);
  const lectorRef = useRef(null);
  const bloqueada = ['Cerrada', 'Cancelada'].includes(datos.estado);
  useEffect(() => () => lectorRef.current?.abort(), []);

  function cambiar(event) {
    const { name, value, checked, type } = event.target;
    setDatos((actuales) => ({ ...actuales, [name]: type === 'checkbox' ? checked : value }));
    setErrores((actuales) => { const siguientes = { ...actuales }; delete siguientes[name]; return siguientes; });
  }

  function cargarImagen(archivo) {
    if (!archivo) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type) || archivo.size > 5 * 1024 * 1024) {
      setErrorImagen('Selecciona una imagen JPG, PNG o WebP de hasta 5 MB.');
      return;
    }
    lectorRef.current?.abort();
    const lector = new FileReader();
    lectorRef.current = lector;
    setCargandoImagen(true);
    lector.onload = () => { setDatos((actuales) => ({ ...actuales, imagen: lector.result })); setErrorImagen(''); setCargandoImagen(false); };
    lector.onerror = () => { setErrorImagen('No se pudo leer la imagen. Inténtalo nuevamente.'); setCargandoImagen(false); };
    lector.readAsDataURL(archivo);
  }

  // Guarda en la base de datos por la API. Si el servidor rechaza algo, se muestra su mensaje.
  async function guardar(estado) {
    const actividad = { ...datos, titulo: datos.titulo.trim(), descripcion: datos.descripcion.trim(), lugar: datos.lugar.trim(), cupo: Number(datos.cupo), estado };
    try {
      const resultado = await guardarActividad(actividad);
      navigate(ruta, { state: {
        mensaje: resultado.message,
        periodo: actividad.fecha && (actividad.fecha < '2026-08-01' || actividad.fecha > '2026-12-31') ? 'todos' : 'ciclo'
      } });
    } catch (error) {
      setModal(null);
      setErrorServidor(mensajeDeError(error, 'No se pudo guardar la actividad.'));
    }
  }

  function revisar(publicar) {
    const nuevosErrores = validarActividad(datos, publicar);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length) {
      document.getElementById(`act-${Object.keys(nuevosErrores)[0]}`)?.focus();
      return;
    }
    if (publicar) setModal('publicar');
    else guardar('Borrador');
  }

  async function cancelarActividad(event) {
    event.preventDefault();
    if (!motivo.trim()) { setErrorMotivo('El motivo de cancelación es obligatorio.'); return; }
    try {
      const resultado = await guardarActividad({ ...existente, estado: 'Cancelada', motivoCancelacion: motivo.trim() });
      navigate(ruta, { state: { mensaje: resultado.message } });
    } catch (error) {
      setErrorMotivo(mensajeDeError(error, 'No se pudo cancelar la actividad.'));
    }
  }

  function campo(nombre, etiqueta, type = 'text', props = {}) {
    return <div className="act-field"><label htmlFor={`act-${nombre}`}>{etiqueta}</label><input id={`act-${nombre}`} name={nombre} type={type} value={datos[nombre]} onChange={cambiar} aria-invalid={Boolean(errores[nombre])} aria-describedby={errores[nombre] ? `act-error-${nombre}` : undefined} {...props} />{errores[nombre] && <span id={`act-error-${nombre}`} className="act-error">{errores[nombre]}</span>}</div>;
  }

  return <div className="act-page"><BarraClubActividades idClub={idClub} /><div className="act-container act-form-grid">
    <form className="act-panel act-form" onSubmit={(event) => { event.preventDefault(); revisar(true); }} noValidate>
      <div className="act-form-title"><h1>{existente ? 'Editar actividad' : 'Nueva actividad'}</h1>{existente && <EstadoActividad estado={datos.estado} />}</div>
      <fieldset disabled={bloqueada}>
        {campo('titulo', 'Título', 'text', { maxLength: 120, placeholder: 'Taller de introducción a Arduino' })}
        <div className="act-field"><label htmlFor="act-descripcion">Descripción</label><textarea id="act-descripcion" name="descripcion" rows="3" value={datos.descripcion} onChange={cambiar} placeholder={descripcionArduino} aria-invalid={Boolean(errores.descripcion)} aria-describedby={errores.descripcion ? 'act-error-descripcion' : undefined} maxLength={2000} />{errores.descripcion && <span className="act-error" id="act-error-descripcion">{errores.descripcion}</span>}</div>
        <div className="act-form-three">
          <div className="act-field"><label htmlFor="act-tipo">Tipo</label><select id="act-tipo" name="tipo" value={datos.tipo} onChange={cambiar}>{tiposActividades.map((tipo) => <option key={tipo}>{tipo}</option>)}</select></div>
          {campo('fecha', 'Fecha', 'date')}
          <div className="act-time-range">{campo('hora', 'Hora de inicio', 'time')}{campo('horaFin', 'Hora de fin', 'time')}</div>
        </div>
        <div className="act-form-place">{campo('lugar', 'Lugar', 'text', { list: 'act-lugares', placeholder: 'Laboratorio de Robótica H-210', maxLength: 160 })}{campo('cupo', 'Cupo', 'number', { min: Math.max(1, datos.inscritos), step: 1 })}</div>
        <datalist id="act-lugares">{['Laboratorio H-210', 'Explanada central', 'Auditorio Q-101', 'Coliseo', 'Sala de ensayo N-002', 'Salida puerta 3'].map((lugar) => <option key={lugar} value={lugar} />)}</datalist>
        <label className="act-toggle-row" htmlFor="act-no-miembros"><span><strong>Admite estudiantes que no son miembros</strong><small>Si se desactiva, solo los miembros del club podrán inscribirse.</small></span><input id="act-no-miembros" role="switch" type="checkbox" name="admiteNoMiembros" checked={datos.admiteNoMiembros} onChange={cambiar} /></label>
        <div className="act-field"><label htmlFor="act-imagen">Imagen de portada</label><label className="act-upload" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (!bloqueada) cargarImagen(event.dataTransfer.files[0]); }}>
          <span>{cargandoImagen ? 'Cargando imagen…' : datos.imagen ? 'Imagen seleccionada · haz clic para cambiarla' : 'arrastra una imagen 960×540 o haz clic para subirla'}</span><input id="act-imagen" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => cargarImagen(event.target.files[0])} />
        </label>{errorImagen && <span className="act-error" role="alert">{errorImagen}</span>}</div>
      </fieldset>
      {errorServidor && <p className="act-error" role="alert">{errorServidor}</p>}
      {bloqueada && <p className="act-info">Esta actividad está {datos.estado.toLowerCase()} y no admite modificaciones ni nuevas inscripciones.</p>}
      <div className="act-form-actions"><Link className="act-text-button" to={ruta}>{bloqueada ? 'Volver' : 'Cancelar'}</Link><div>
        {existente?.estado === 'Publicada' && <button className="act-btn act-btn-danger-outline" type="button" onClick={() => setModal('cancelar')}>Cancelar actividad</button>}
        {!bloqueada && <>{datos.estado === 'Borrador' && <button className="act-btn act-btn-outline" type="button" disabled={cargandoImagen} onClick={() => revisar(false)}>Guardar borrador</button>}<button className="act-btn act-btn-primary" type="submit" disabled={cargandoImagen}>{datos.estado === 'Publicada' ? 'Guardar cambios' : 'Publicar actividad'}</button></>}
      </div></div>
    </form>
    <aside className="act-preview-column"><section className="act-panel act-preview"><h2>Vista previa en la cartelera</h2><TarjetaActividad actividad={datos} previa /><p>La vista previa se actualiza mientras se completa el formulario.</p></section>
      {Object.keys(errores).length > 0 && <section className="act-panel act-validation" role="alert"><h2>Estado con errores de validación</h2><p className="act-danger">Revisa {Object.keys(errores).length} campos antes de publicar.</p><ul>{Object.entries(errores).map(([nombre, error]) => <li key={nombre}><a href={`#act-${nombre}`}>{error}</a></li>)}</ul><p>Los errores se muestran junto a cada campo. Puedes corregirlos y volver a intentar.</p></section>}
    </aside>
  </div>
    {modal === 'publicar' && <ModalActividad titulo={datos.estado === 'Publicada' ? 'Guardar cambios de la actividad' : 'Publicar en la cartelera'} onClose={() => setModal(null)}>
      <p>Esto es lo que verán los estudiantes. Al publicar, la actividad queda visible para toda la universidad.</p>
      <dl className="act-summary"><div><dt>Actividad</dt><dd>{datos.titulo}</dd></div><div><dt>Fecha y hora</dt><dd>{fechaActividad(datos.fecha)} · {datos.hora} — {datos.horaFin}</dd></div><div><dt>Lugar</dt><dd>{datos.lugar}</dd></div><div><dt>Cupo</dt><dd>{datos.cupo} personas · {datos.admiteNoMiembros ? 'admite no miembros' : 'solo miembros del club'}</dd></div></dl>
      <p className="act-info">{datos.estado === 'Publicada' ? 'La actividad seguirá publicada con los datos actualizados.' : 'Al publicar, el estado pasa de borrador a publicada y se habilitan las inscripciones.'}</p>
      <div className="act-modal-actions"><button className="act-btn" onClick={() => setModal(null)}>Volver a editar</button><button className="act-btn act-btn-primary" onClick={() => guardar('Publicada')}>{datos.estado === 'Publicada' ? 'Guardar cambios' : 'Publicar'}</button></div>
    </ModalActividad>}
    {modal === 'cancelar' && <ModalActividad titulo="Cancelar la actividad" onClose={() => setModal(null)} peligro><form onSubmit={cancelarActividad} noValidate>
      <p>«{existente.titulo}» del {fechaActividad(existente.fecha)} tiene <strong>{existente.inscritos} inscritos</strong> y <strong>{existente.espera} personas en lista de espera</strong>.</p>
      <div className="act-field"><label htmlFor="act-motivo">Motivo (obligatorio)</label><textarea id="act-motivo" rows="4" value={motivo} onChange={(event) => { setMotivo(event.target.value); setErrorMotivo(''); }} maxLength={500} aria-invalid={Boolean(errorMotivo)} aria-describedby={errorMotivo ? 'act-error-motivo' : undefined} placeholder="Indica el motivo de la cancelación" />{errorMotivo && <span className="act-error" id="act-error-motivo" role="alert">{errorMotivo}</span>}</div>
      <p className="act-danger">La actividad quedará como cancelada en la cartelera y no admitirá nuevas inscripciones.</p>
      <div className="act-modal-actions"><button type="button" className="act-btn" onClick={() => setModal(null)}>Volver</button><button className="act-btn act-btn-danger" type="submit">Cancelar actividad</button></div>
    </form></ModalActividad>}
  </div>;
}
