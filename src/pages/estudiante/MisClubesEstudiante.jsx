// src/pages/estudiante/MisClubesEstudiante.jsx
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './MisClubesEstudiante.css';

const ESTADOS = {
  aprobada: { label: 'Aprobada', className: 'mce-status-approved' },
  pendiente: { label: 'Pendiente', className: 'mce-status-pending' },
  rechazada: { label: 'Rechazada', className: 'mce-status-rejected' },
};

export default function MisClubesEstudiante() {
  const [membresias, setMembresias] = useState([]);
  const [sugerencias, setSugerencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [membresiaSeleccionada, setMembresiaSeleccionada] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');

  const membresiasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase('es');
    return membresias.filter((membresia) => {
      const coincideTexto = !termino || `${membresia.nombre} ${membresia.categoria}`.toLocaleLowerCase('es').includes(termino);
      const coincideEstado = filtroEstado === 'todas' || membresia.estado === filtroEstado;
      return coincideTexto && coincideEstado;
    });
  }, [membresias, busqueda, filtroEstado]);

  const cantidadAprobadas = membresias.filter((item) => item.estado === 'aprobada').length;
  const cantidadPendientes = membresias.filter((item) => item.estado === 'pendiente').length;
  const cantidadRechazadas = membresias.filter((item) => item.estado === 'rechazada').length;

  useEffect(() => {
    _cargarMembresias();
  }, []);

  // Membresías y solicitudes del estudiante + sugerencias (clubes activos a los que aún no pertenece)
  const _cargarMembresias = async () => {
    try {
      const respuesta = await axios.get('/api/v1/memberships/me');
      const lista = respuesta.data.data;
      setMembresias(lista);

      const clubes = await axios.get('/api/v1/clubs');
      const propios = lista.map((item) => item.slug);
      setSugerencias(clubes.data.data
        .filter((club) => club.estado === 'activo' && !propios.includes(club.slug))
        .sort((a, b) => b.miembros - a.miembros)
        .slice(0, 4));
    } catch (error) {
      console.error(error);
      setError('No pudimos cargar tus clubes.');
    } finally {
      setCargando(false);
    }
  };

  // Retiro voluntario de un club o retiro de una solicitud
  const confirmarRetiro = async () => {
    if (!membresiaSeleccionada) return;
    try {
      const url = membresiaSeleccionada.tipo === 'membresia'
        ? '/api/v1/memberships/' + membresiaSeleccionada.registroId
        : '/api/v1/requests/' + membresiaSeleccionada.registroId;
      const respuesta = await axios.delete(url);
      setMensaje(respuesta.data.message + ` (${membresiaSeleccionada.nombre})`);
      _cargarMembresias();
    } catch (error) {
      setMensaje(error.response?.data?.message || 'No se pudo completar el retiro.');
    }
    setMembresiaSeleccionada(null);
  };

  return (
    <div className="mis-clubes-estudiante">
      <div className="mce-container">
        <nav className="mce-breadcrumb" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">·</span>
          <span>Mis clubes</span>
        </nav>

        <header className="mce-page-heading">
          <div>
            <h1>Mis clubes</h1>
            <p>
              {cantidadAprobadas} membresías activas · {cantidadPendientes} solicitud pendiente · {cantidadRechazadas} solicitud rechazada
            </p>
          </div>
          <Link className="mce-directory-button" to="/directorio">Explorar directorio <span aria-hidden="true">↗</span></Link>
        </header>

        {cargando && <p>Cargando…</p>}
        {error && <p role="alert">{error}</p>}
        {mensaje && (
          <div className="mce-feedback" role="status">
            <span>{mensaje}</span>
            <button type="button" onClick={() => setMensaje('')} aria-label="Cerrar mensaje">×</button>
          </div>
        )}

        {/* // h5 - desarrollo de la visualización de solicitudes pendientes enviadas desde la vista 5.1. */}
        <div className="mce-layout">
          <section className="mce-memberships" aria-labelledby="mce-memberships-title">
            <div className="mce-list-heading">
              <div>
                <h2 id="mce-memberships-title">Tus membresías y solicitudes</h2>
                <p>Consulta el estado de ingreso y accede a los espacios de tus clubes.</p>
              </div>
              <span className="mce-total-pill">{membresiasFiltradas.length} {membresiasFiltradas.length === 1 ? 'resultado' : 'resultados'}</span>
            </div>

            <div className="mce-controls">
              <label className="mce-search-box">
                <span aria-hidden="true">⌕</span>
                <input
                  value={busqueda}
                  onChange={(event) => setBusqueda(event.target.value)}
                  placeholder="Buscar por nombre de club"
                  aria-label="Buscar membresías"
                />
                {busqueda && <button type="button" onClick={() => setBusqueda('')} aria-label="Limpiar búsqueda">×</button>}
              </label>
              <label className="mce-status-filter">
                <span className="mce-sr-only">Filtrar por estado</span>
                <select value={filtroEstado} onChange={(event) => setFiltroEstado(event.target.value)}>
                  <option value="todas">Todos los estados</option>
                  <option value="aprobada">Aprobadas</option>
                  <option value="pendiente">Pendientes</option>
                  <option value="rechazada">Rechazadas</option>
                </select>
              </label>
            </div>

            {membresiasFiltradas.length > 0 ? (
              <div className="mce-membership-list">
                {membresiasFiltradas.map((membresia) => {
                  const estado = ESTADOS[membresia.estado];
                  return (
                    <article className="mce-membership-card" key={membresia.id}>
                      <div className={`mce-club-avatar mce-avatar-${membresia.color}`} aria-hidden="true">{membresia.iniciales}</div>
                      <div className="mce-membership-info">
                        <h3>{membresia.nombre}</h3>
                        <p>{membresia.fecha} <span aria-hidden="true">·</span> {membresia.rol}</p>
                        <span className={`mce-category mce-category-${membresia.color}`}>{membresia.categoria}</span>
                      </div>
                      <div className="mce-membership-status-actions">
                        <span className={`mce-status-badge ${estado.className}`}>{estado.label}</span>
                        {membresia.estado === 'aprobada' ? (
                          <Link className="mce-action-outline" to={`/clubes/${membresia.slug}/tablon`}>Ver tablón</Link>
                        ) : (
                          <Link className="mce-action-outline" to={`/clubes/${membresia.slug}`}>Ver ficha</Link>
                        )}
                        <button className="mce-withdraw-button" type="button" onClick={() => setMembresiaSeleccionada(membresia)}>
                          {membresia.estado === 'aprobada' ? 'Retirarme' : 'Retirar solicitud'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : membresias.length > 0 ? (
              <div className="mce-filter-empty">
                <span className="mce-empty-icon" aria-hidden="true">⌕</span>
                <h3>No encontramos resultados</h3>
                <p>Prueba con otro nombre o cambia el filtro de estado.</p>
                <button type="button" className="mce-text-button" onClick={() => { setBusqueda(''); setFiltroEstado('todas'); }}>Limpiar filtros</button>
              </div>
            ) : (
              <div className="mce-empty-state">
                <span className="mce-empty-icon" aria-hidden="true">i</span>
                <h3>Todavía no perteneces a ningún club</h3>
                <p>Explora el directorio y solicita tu ingreso al que más te interese.</p>
                <Link className="mce-empty-cta" to="/directorio">Ir al directorio</Link>
              </div>
            )}
          </section>

          <aside className="mce-sidebar">
            <section className="mce-suggestions-card" aria-labelledby="mce-suggestions-title">
              <div className="mce-sidebar-heading">
                <h2 id="mce-suggestions-title">Sugerencias según tus intereses</h2>
                <p>Descubre otras comunidades de la universidad.</p>
              </div>
              <div className="mce-suggestion-list">
                {sugerencias.map((club) => (
                  <article className="mce-suggestion" key={club.id}>
                    <span className={`mce-suggestion-dot mce-dot-${club.color}`} aria-hidden="true" />
                    <div className="mce-suggestion-info">
                      <h3>{club.nombre}</h3>
                      <p>{club.categoria} <span aria-hidden="true">·</span> {club.miembros} miembros</p>
                    </div>
                    <Link to={`/clubes/${club.slug}`} className="mce-suggestion-link">Ver ficha</Link>
                  </article>
                ))}
              </div>
              <Link className="mce-all-suggestions" to="/directorio">Ver todos los clubes <span aria-hidden="true">→</span></Link>
            </section>

          </aside>
        </div>
      </div>

      {membresiaSeleccionada && (
        <div className="mce-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setMembresiaSeleccionada(null); }}>
          <section className="mce-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="mce-modal-title">
            <button className="mce-modal-close" type="button" onClick={() => setMembresiaSeleccionada(null)} aria-label="Cerrar ventana">×</button>
            <span className="mce-modal-icon" aria-hidden="true">!</span>
            <h2 id="mce-modal-title">
              {membresiaSeleccionada.estado === 'aprobada' ? '¿Quieres retirarte del club?' : '¿Quieres retirar esta solicitud?'}
            </h2>
            <p>
              {membresiaSeleccionada.estado === 'aprobada'
                ? `Dejarás de figurar como miembro de ${membresiaSeleccionada.nombre}.`
                : `Se quitará de esta lista tu solicitud de ${membresiaSeleccionada.nombre}.`}
            </p>
            <div className="mce-modal-actions">
              <button type="button" className="mce-cancel-button" onClick={() => setMembresiaSeleccionada(null)}>Cancelar</button>
              <button type="button" className="mce-confirm-withdraw" onClick={confirmarRetiro}>Confirmar retiro</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
