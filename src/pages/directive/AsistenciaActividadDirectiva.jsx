import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { useActividades } from '../actividades/ActividadesContext';
import { fechaActividad } from '../actividades/datosActividades';
import { ActividadNoEncontrada, BarraClubActividades } from '../actividades/ComponentesActividades';
import './AsistenciaActividadDirectiva.css';

function etiquetaEstado(estado) {
  if (estado === 'asistio') return 'Asistió';
  if (estado === 'noAsistio') return 'No asistió';
  return 'Sin marcar';
}

/** Diálogo de confirmación: se mantiene separado para que sea fácil de reutilizar y ajustar. */
function ConfirmarCierreDialog({ onCancel, onConfirm }) {
  return (
    <div
      className="asistencia-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        className="asistencia-modal asistencia-confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="asistencia-cerrar-title"
        aria-describedby="asistencia-cerrar-description"
      >
        <div className="asistencia-modal-header">
          <div className="asistencia-modal-icon is-warning" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.9 18.4A1.8 1.8 0 0 0 3.5 21h17a1.8 1.8 0 0 0 1.6-2.6L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>
          </div>
          <button className="asistencia-modal-close" type="button" onClick={onCancel} aria-label="Cerrar diálogo">×</button>
        </div>
        <h2 id="asistencia-cerrar-title">¿Cerrar el registro de asistencia?</h2>
        <p className="asistencia-modal-description" id="asistencia-cerrar-description">
          Cuando cierres el registro, ya no podrás modificar las marcas ni las notas de los inscritos.
        </p>
        <div className="asistencia-modal-actions">
          <button className="asistencia-btn asistencia-btn-outline" type="button" onClick={onCancel}>Seguir registrando</button>
          <button className="asistencia-btn asistencia-btn-primary" type="button" onClick={onConfirm}>Sí, cerrar registro</button>
        </div>
      </section>
    </div>
  );
}

/** Estado final presentado como un diálogo centrado, sin navegación ni tabla detrás. */
function RegistroCerradoDialog({ actividad, fecha, cerradoPor, totalAsistieron, totalNoAsistieron, onDownload, rutaActividades }) {
  return (
    <div className="asistencia-modal-backdrop asistencia-closed-backdrop" role="presentation">
      <article
        className="asistencia-closed-card asistencia-closed-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="asistencia-cerrado-titulo"
        aria-describedby="asistencia-cerrado-confirmacion"
      >
        <header className="asistencia-closed-card-header">
          <div className="asistencia-closed-copy">
            <h1 id="asistencia-cerrado-titulo">Registro cerrado</h1>
            <p>{actividad.titulo} · {fecha}</p>
          </div>
          <div className="asistencia-closed-stats" aria-label="Resumen final de asistencia">
            <div className="asistencia-closed-stat is-present">
              <strong>{totalAsistieron}</strong>
              <span>asistieron</span>
            </div>
            <div className="asistencia-closed-stat is-absent">
              <strong>{totalNoAsistieron}</strong>
              <span>no asistieron</span>
            </div>
          </div>
        </header>

        <div className="asistencia-closed-confirmation" id="asistencia-cerrado-confirmacion" role="status">
          Cerrado el {fecha} por {cerradoPor}. La asistencia ya no se puede modificar.
        </div>

        <div className="asistencia-closed-actions">
          <button className="asistencia-btn asistencia-btn-outline asistencia-download-report" type="button" onClick={onDownload}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 18v3h14v-3"/></svg>
            Descargar reporte de asistencia
          </button>
          <Link className="asistencia-btn asistencia-btn-back-activities" to={rutaActividades}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M5 12h14"/></svg>
            Volver a actividades
          </Link>
        </div>
      </article>
    </div>
  );
}

export default function AsistenciaActividadDirectiva() {
  const { id, actividadId } = useParams();
  const { actividades, clubes } = useActividades();
  const club = clubes[id];
  const actividad = actividades.find((item) => item.id === actividadId && item.clubId === id);
  // Registro de asistencia real, desde la base de datos
  const [registros, setRegistros] = useState([]);
  const [datosCierre, setDatosCierre] = useState(null);
  // Las notas no tienen columna en la base de datos: solo se guardan mientras la página está abierta
  const [notas, setNotas] = useState({});
  const [notaSeleccionada, setNotaSeleccionada] = useState(null);
  const [textoNota, setTextoNota] = useState('');
  const [confirmarCierre, setConfirmarCierre] = useState(false);
  const [aviso, setAviso] = useState('');

  const totalInscritos = registros.length;
  const cerrado = Boolean(datosCierre);
  const totalAsistieron = registros.filter((persona) => persona.estado === 'asistio').length;
  const totalNoAsistieron = registros.filter((persona) => persona.estado === 'noAsistio').length;
  const porcentaje = totalInscritos ? Math.round((totalAsistieron / totalInscritos) * 100) : 0;

  // Los diálogos bloquean el scroll del fondo y se pueden cerrar con Escape.
  useEffect(() => {
    const dialogoAbierto = !cerrado && (confirmarCierre || Boolean(notaSeleccionada));
    if (!dialogoAbierto) return undefined;

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function manejarTecla(event) {
      if (event.key !== 'Escape') return;
      if (confirmarCierre) setConfirmarCierre(false);
      else if (notaSeleccionada) setNotaSeleccionada(null);
    }

    window.addEventListener('keydown', manejarTecla);
    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener('keydown', manejarTecla);
    };
  }, [confirmarCierre, notaSeleccionada, cerrado]);

  useEffect(() => {
    _cargarAsistencia();
  }, [actividadId]);

  const _aplicarDatos = (datos) => {
    setRegistros(datos.registros.map((persona) => ({ ...persona, nota: notas[persona.id] || '' })));
    setDatosCierre(datos.cerrado ? { fecha: datos.fechaCierre, cerradoPor: datos.cerradoPor } : null);
  };

  const _cargarAsistencia = async () => {
    try {
      const respuesta = await axios.get(`/api/v1/activities/${actividadId}/attendance`);
      _aplicarDatos(respuesta.data.data);
    } catch (error) {
      setAviso(error.response?.data?.message || 'No se pudo cargar el registro de asistencia.');
    }
  };

  // Guarda en la base de datos las marcas indicadas: [{ id, estado }]
  const _guardarMarcas = async (marcas, mensaje = '') => {
    if (cerrado || !actividad) return;
    try {
      const respuesta = await axios.put(`/api/v1/activities/${actividadId}/attendance`, { registros: marcas });
      _aplicarDatos(respuesta.data.data);
      if (mensaje) setAviso(mensaje);
    } catch (error) {
      setAviso(error.response?.data?.message || 'No se pudo guardar la asistencia.');
    }
  };

  function cambiarAsistencia(personaId, marcado) {
    _guardarMarcas([{ id: personaId, estado: marcado ? 'asistio' : 'noAsistio' }]);
  }

  function marcarTodos() {
    _guardarMarcas(registros.map((persona) => ({ id: persona.id, estado: 'asistio' })), `Se marcó la asistencia de los ${totalInscritos} inscritos.`);
  }

  function abrirNota(persona) {
    if (cerrado) return;
    setNotaSeleccionada(persona);
    setTextoNota(persona.nota || '');
  }

  function guardarNota() {
    if (!notaSeleccionada) return;
    setNotas((actuales) => ({ ...actuales, [notaSeleccionada.id]: textoNota.trim() }));
    setRegistros((actuales) => actuales.map((persona) => persona.id === notaSeleccionada.id
      ? { ...persona, nota: textoNota.trim() }
      : persona));
    setNotaSeleccionada(null);
    setTextoNota('');
    setAviso('La nota se guardó mientras la página esté abierta.');
  }

  // Al cerrar, el servidor marca como inasistencia a quienes quedaron sin marcar
  async function cerrarRegistro() {
    try {
      const respuesta = await axios.put(`/api/v1/activities/${actividadId}/attendance/close`);
      _aplicarDatos(respuesta.data.data);
      setConfirmarCierre(false);
      setNotaSeleccionada(null);
      setAviso('');
    } catch (error) {
      setConfirmarCierre(false);
      setAviso(error.response?.data?.message || 'No se pudo cerrar el registro.');
    }
  }

  function exportarReporte() {
    const filas = [
      ['Actividad', actividad.titulo],
      ['Fecha de actividad', fechaActividad(actividad.fecha)],
      ['Estudiante', 'Carrera', 'Miembro', 'Asistencia', 'Nota'],
      ...registros.map((persona) => [
        persona.nombre,
        persona.carrera,
        persona.miembro ? 'Sí' : 'No',
        etiquetaEstado(persona.estado),
        persona.nota || ''
      ])
    ];
    const csv = filas
      .map((fila) => fila.map((valor) => `"${String(valor).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const archivo = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `reporte-asistencia-${actividad.id}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
  }

  if (!club || !actividad) {
    return <ActividadNoEncontrada ruta={id ? `/directiva/club/${id}/actividades` : '/directiva/mis-clubes'} />;
  }

  return (
    <div className="asistencia-page">
      {!cerrado && <BarraClubActividades idClub={id} />}

      {cerrado ? (
        <RegistroCerradoDialog
          actividad={actividad}
          fecha={datosCierre?.fecha || fechaActividad(actividad.fecha)}
          cerradoPor={datosCierre?.cerradoPor || ''}
          totalAsistieron={totalAsistieron}
          totalNoAsistieron={totalNoAsistieron}
          onDownload={exportarReporte}
          rutaActividades={`/directiva/club/${id}/actividades`}
        />
      ) : (
        <section className="asistencia-body">
          <div className="asistencia-breadcrumb">Actividades · {actividad.titulo} · Asistencia</div>

          <header className="asistencia-heading">
            <div className="asistencia-heading-copy">
              <h1>Asistencia</h1>
              <p>{fechaActividad(actividad.fecha)} · {actividad.hora || 'Hora por definir'} · {actividad.lugar || 'Lugar por definir'} · {totalInscritos} inscritos</p>
            </div>
            <div className="asistencia-actions">
              <button className="asistencia-btn asistencia-btn-outline" type="button" onClick={marcarTodos} disabled={!totalInscritos}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
                Marcar todos
              </button>
              <button className="asistencia-btn asistencia-btn-primary" type="button" onClick={() => setConfirmarCierre(true)}>
                Cerrar registro
              </button>
            </div>
          </header>

          {aviso && (
            <div className="asistencia-notice" role="status">
              <span>{aviso}</span>
              <button type="button" aria-label="Cerrar aviso" onClick={() => setAviso('')}>×</button>
            </div>
          )}

          <section className="asistencia-progress" aria-label="Resumen de asistencia">
            <div className="asistencia-progress-number"><strong>{totalAsistieron}</strong><span>/ {totalInscritos}</span></div>
            <div className="asistencia-progress-label">asistentes marcados sobre inscritos</div>
            <div className="asistencia-progress-track" role="progressbar" aria-label="Porcentaje de asistencia" aria-valuemin="0" aria-valuemax="100" aria-valuenow={porcentaje}>
              <span style={{ width: `${porcentaje}%` }} />
            </div>
            <strong className="asistencia-progress-percent">{porcentaje} %</strong>
          </section>

          <section className="asistencia-table-card" aria-label="Lista de inscritos para registrar asistencia">
            <div className="asistencia-table-scroll">
              <table className="asistencia-table">
                <thead>
                  <tr><th className="asistencia-check-heading">Asistió</th><th>Inscrito</th><th>Carrera</th><th>Miembro</th><th>Marcado</th><th>Nota</th></tr>
                </thead>
                <tbody>
                  {registros.length > 0 ? registros.map((persona) => (
                    <tr key={persona.id}>
                      <td className="asistencia-check-cell">
                        <label className="asistencia-checkbox">
                          <input
                            type="checkbox"
                            checked={persona.estado === 'asistio'}
                            onChange={(event) => cambiarAsistencia(persona.id, event.target.checked)}
                            aria-label={`Marcar asistencia de ${persona.nombre}`}
                          />
                          <span aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8.2 2.8 2.8 6.2-6.3" /></svg></span>
                        </label>
                      </td>
                      <td className="asistencia-person-name">{persona.nombre}</td>
                      <td>{persona.carrera}</td>
                      <td><span className={`asistencia-member${persona.miembro ? ' is-member' : ''}`}>{persona.miembro ? 'Sí' : 'No'}</span></td>
                      <td><span className={`asistencia-status is-${persona.estado}`}>{etiquetaEstado(persona.estado)}</span></td>
                      <td>
                        <button className="asistencia-note-btn" type="button" onClick={() => abrirNota(persona)}>
                          {persona.nota ? 'Editar nota' : 'Agregar nota'}
                        </button>
                        {persona.nota && <span className="asistencia-note-indicator" title={persona.nota} aria-label={`Nota: ${persona.nota}`}>●</span>}
                      </td>
                    </tr>
                  )) : (
                    <tr><td className="asistencia-empty" colSpan="6">Esta actividad todavía no tiene inscritos.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {registros.length > 7 && <div className="asistencia-table-footer">Mostrando 7 filas a la vez · {registros.length} inscritos en total · desplázate dentro de la tabla para ver el resto</div>}
          </section>

          <div className="asistencia-bottom-links">
            <Link to={`/directiva/club/${id}/actividades/${actividadId}/inscritos`}><span aria-hidden="true">←</span> Volver a inscritos</Link>
            <span>{totalInscritos - totalAsistieron} inscritos sin asistencia confirmada</span>
          </div>
        </section>
      )}

      {!cerrado && notaSeleccionada && (
        <div className="asistencia-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setNotaSeleccionada(null); }}>
          <section className="asistencia-modal" role="dialog" aria-modal="true" aria-labelledby="asistencia-nota-title">
            <div className="asistencia-modal-header">
              <div className="asistencia-modal-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></div>
              <button className="asistencia-modal-close" type="button" onClick={() => setNotaSeleccionada(null)} aria-label="Cerrar">×</button>
            </div>
            <h2 id="asistencia-nota-title">Nota de asistencia</h2>
            <p className="asistencia-modal-subtitle">{notaSeleccionada.nombre}</p>
            <label className="asistencia-note-label" htmlFor="asistencia-nota">Observación (opcional)</label>
            <textarea id="asistencia-nota" value={textoNota} onChange={(event) => setTextoNota(event.target.value)} maxLength={500} placeholder="Escribe una observación sobre la asistencia..." rows={4} autoFocus />
            <div className="asistencia-modal-counter">{textoNota.length}/500 caracteres</div>
            <div className="asistencia-modal-actions">
              <button className="asistencia-btn asistencia-btn-outline" type="button" onClick={() => setNotaSeleccionada(null)}>Cancelar</button>
              <button className="asistencia-btn asistencia-btn-primary" type="button" onClick={guardarNota}>Guardar nota</button>
            </div>
          </section>
        </div>
      )}

      {!cerrado && confirmarCierre && (
        <ConfirmarCierreDialog
          onCancel={() => setConfirmarCierre(false)}
          onConfirm={cerrarRegistro}
        />
      )}
    </div>
  );
}
