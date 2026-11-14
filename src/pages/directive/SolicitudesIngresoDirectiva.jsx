import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, NavLink, useParams } from 'react-router-dom';
import './SolicitudesIngresoDirectiva.css';

export default function SolicitudesIngresoDirectiva() {
  const { id } = useParams();
  const idClub = id || 'robotica';
  const rutaClub = `/directiva/club/${idClub}`;

  const [solicitudes, setSolicitudes] = useState([]);
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [modalRechazo, setModalRechazo] = useState(null);
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [mensajeResultado, setMensajeResultado] = useState('');
  const [tipoResultado, setTipoResultado] = useState('exito');

  useEffect(() => {
    _cargarSolicitudes();
  }, [idClub]);

  // Solicitudes pendientes del club, desde la base de datos
  const _cargarSolicitudes = async () => {
    try {
      const respuesta = await axios.get(`/api/v1/clubs/${idClub}/requests`);
      setSolicitudes(respuesta.data.data);
    } catch (error) {
      mostrarResultado(error.response?.data?.message || 'No se pudieron cargar las solicitudes.', 'error');
    }
  };

  const todasSeleccionadas =
    solicitudes.length > 0 && seleccionadas.length === solicitudes.length;

  function alternarSeleccion(idSolicitud) {
    setSeleccionadas((actuales) =>
      actuales.includes(idSolicitud)
        ? actuales.filter((idActual) => idActual !== idSolicitud)
        : [...actuales, idSolicitud]
    );
    setMensajeResultado('');
  }

  function alternarSeleccionTodas(event) {
    setSeleccionadas(
      event.target.checked ? solicitudes.map((solicitud) => solicitud.id) : []
    );
    setMensajeResultado('');
  }

  function mostrarResultado(texto, tipo = 'exito') {
    setMensajeResultado(texto);
    setTipoResultado(tipo);
  }

  // Aprueba una o varias solicitudes: se crea la membresía de cada estudiante
  async function aprobarSolicitudes(idsSolicitudes) {
    if (idsSolicitudes.length === 0) return;
    try {
      const respuesta = await axios.put(`/api/v1/clubs/${idClub}/requests/approve`, { ids: idsSolicitudes });
      setSeleccionadas((actuales) => actuales.filter((idActual) => !idsSolicitudes.includes(idActual)));
      mostrarResultado(respuesta.data.message);
      _cargarSolicitudes();
    } catch (error) {
      mostrarResultado(error.response?.data?.message || 'No se pudieron aprobar las solicitudes.', 'error');
    }
  }

  function abrirRechazo(idsSolicitudes) {
    if (idsSolicitudes.length === 0) return;
    setModalRechazo(idsSolicitudes);
    setMotivoRechazo('');
    setMensajeResultado('');
  }

  // Rechaza una o varias solicitudes con el motivo (queda registrado en la base de datos)
  async function confirmarRechazo(event) {
    event.preventDefault();
    const motivo = motivoRechazo.trim();
    if (!motivo || !modalRechazo) return;
    try {
      const respuesta = await axios.put(`/api/v1/clubs/${idClub}/requests/reject`, { ids: modalRechazo, motivo });
      setSeleccionadas((actuales) => actuales.filter((idActual) => !modalRechazo.includes(idActual)));
      setModalRechazo(null);
      setMotivoRechazo('');
      mostrarResultado(respuesta.data.message);
      _cargarSolicitudes();
    } catch (error) {
      mostrarResultado(error.response?.data?.message || 'No se pudieron rechazar las solicitudes.', 'error');
    }
  }

  function cancelarRechazo() {
    setModalRechazo(null);
    setMotivoRechazo('');
  }

  return (
    <div className="solicitudes-page">
      {/* Barra contextual del club. Se mantiene aquí para seguir el mockup. */}
      <div className="solicitudes-club-subnav">
        <div className="solicitudes-club-subnav-left">
          <div className="solicitudes-club-avatar" aria-hidden="true">RB</div>
          <span className="solicitudes-club-name">Club de Robótica</span>

          <nav className="solicitudes-club-tabs" aria-label="Navegación del club">
            <NavLink to={rutaClub} end className={({ isActive }) =>
              `solicitudes-club-tab ${isActive ? 'active' : ''}`
            }>Perfil</NavLink>
            <Link to={`${rutaClub}#imagenes`} className="solicitudes-club-tab">Imágenes</Link>
            <Link to={`${rutaClub}#ingreso`} className="solicitudes-club-tab">Ingreso</Link>
            <NavLink to={`${rutaClub}/solicitudes`} className={({ isActive }) =>
              `solicitudes-club-tab ${isActive ? 'active' : ''}`
            }>Solicitudes</NavLink>
            <NavLink to={`${rutaClub}/miembros`} className={({ isActive }) =>
              `solicitudes-club-tab ${isActive ? 'active' : ''}`
            }>Miembros</NavLink>
            <Link to={`${rutaClub}/actividades`} className="solicitudes-club-tab">Actividades</Link>
            <Link to={`${rutaClub}/tablon`} className="solicitudes-club-tab">Tablón</Link>
          </nav>
        </div>

        <Link to={`/clubes/${idClub}`} className="solicitudes-public-link">
          Ver ficha pública
        </Link>
      </div>

      <div className="solicitudes-content">
        <div className="solicitudes-breadcrumbs">Inicio · Mis clubes · Club de Robótica · Solicitudes</div>

        <div className="solicitudes-heading-row">
          <div>
            <h1>Solicitudes de ingreso</h1>
            <p className="solicitudes-subtitle">
              {solicitudes.length} solicitudes pendientes · ingreso sujeto a aprobación
            </p>
          </div>

          <div className="solicitudes-bulk-actions">
            <span className="solicitudes-selected-count">
              {seleccionadas.length} seleccionadas
            </span>
            <button
              type="button"
              className="solicitudes-button solicitudes-button-approve"
              disabled={seleccionadas.length === 0}
              onClick={() => aprobarSolicitudes(seleccionadas)}
            >
              Aprobar selección
            </button>
            <button
              type="button"
              className="solicitudes-button solicitudes-button-reject-outline"
              disabled={seleccionadas.length === 0}
              onClick={() => abrirRechazo(seleccionadas)}
            >
              Rechazar selección
            </button>
          </div>
        </div>

        {mensajeResultado && (
          <div
            className={`solicitudes-feedback ${tipoResultado}`}
            role="status"
            aria-live="polite"
          >
            {mensajeResultado}
          </div>
        )}

        {solicitudes.length > 0 ? (
          <div className="solicitudes-table-card">
            <div className="solicitudes-table-scroll">
              <table className="solicitudes-table">
                <thead>
                  <tr>
                    <th className="solicitudes-check-column">
                      <input
                        type="checkbox"
                        aria-label="Seleccionar todas las solicitudes"
                        checked={todasSeleccionadas}
                        onChange={alternarSeleccionTodas}
                      />
                    </th>
                    <th>Estudiante</th>
                    <th>Carrera</th>
                    <th>Mensaje de presentación</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {solicitudes.map((solicitud) => {
                    const estaSeleccionada = seleccionadas.includes(solicitud.id);
                    return (
                      <tr
                        key={solicitud.id}
                        className={estaSeleccionada ? 'selected' : ''}
                      >
                        <td className="solicitudes-check-column">
                          <input
                            type="checkbox"
                            aria-label={`Seleccionar solicitud de ${solicitud.estudiante}`}
                            checked={estaSeleccionada}
                            onChange={() => alternarSeleccion(solicitud.id)}
                          />
                        </td>
                        <td className="solicitudes-student-name">{solicitud.estudiante}</td>
                        <td>{solicitud.carrera}</td>
                        <td className="solicitudes-presentation">{solicitud.mensaje}</td>
                        <td className="solicitudes-date">{solicitud.fecha}</td>
                        <td>
                          <div className="solicitudes-row-actions">
                            <button
                              type="button"
                              className="solicitudes-button solicitudes-button-approve"
                              onClick={() => aprobarSolicitudes([solicitud.id])}
                            >
                              Aprobar
                            </button>
                            <button
                              type="button"
                              className="solicitudes-button solicitudes-button-reject-outline"
                              onClick={() => abrirRechazo([solicitud.id])}
                            >
                              Rechazar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <section className="solicitudes-empty-state" aria-labelledby="solicitudes-empty-title">
            <span className="solicitudes-empty-label">Estado vacío</span>
            <div className="solicitudes-empty-message">
              <div className="solicitudes-empty-icon" aria-hidden="true">✓</div>
              <div>
                <h2 id="solicitudes-empty-title">No hay solicitudes pendientes</h2>
                <p>Cuando un estudiante solicite ingresar al club verás aquí.</p>
              </div>
              <Link to={`${rutaClub}/miembros`} className="solicitudes-button solicitudes-button-secondary">
                Ver miembros
              </Link>
            </div>
          </section>
        )}
      </div>

      {modalRechazo && (
        <div
          className="solicitudes-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) cancelarRechazo();
          }}
        >
          <section
            className="solicitudes-rejection-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="solicitudes-rejection-title"
          >
            <button
              type="button"
              className="solicitudes-modal-close"
              aria-label="Cerrar ventana"
              onClick={cancelarRechazo}
            >
              ×
            </button>
            <span className="solicitudes-modal-eyebrow">Club de Robótica</span>
            <h2 id="solicitudes-rejection-title">
              {modalRechazo.length === 1 ? 'Rechazar solicitud' : 'Rechazar selección'}
            </h2>
            <p>
              {modalRechazo.length === 1
                ? 'Registra el motivo del rechazo antes de continuar.'
                : `Se rechazarán ${modalRechazo.length} solicitudes. Escribe el motivo que se registrará para esta selección.`}
            </p>

            <form onSubmit={confirmarRechazo}>
              <label htmlFor="solicitudes-motivo-rechazo">Motivo del rechazo <span>*</span></label>
              <textarea
                id="solicitudes-motivo-rechazo"
                rows="4"
                maxLength={300}
                value={motivoRechazo}
                onChange={(event) => setMotivoRechazo(event.target.value)}
                placeholder="Explica brevemente el motivo del rechazo..."
                required
              />
              <div className="solicitudes-modal-counter">{motivoRechazo.length}/300 caracteres</div>
              <div className="solicitudes-modal-actions">
                <button
                  type="button"
                  className="solicitudes-button solicitudes-button-cancel"
                  onClick={cancelarRechazo}
                >
                  Volver
                </button>
                <button
                  type="submit"
                  className="solicitudes-button solicitudes-button-reject"
                  disabled={!motivoRechazo.trim()}
                >
                  Rechazar solicitud{modalRechazo.length > 1 ? 'es' : ''}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
