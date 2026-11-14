// src/pages/estudiante/DirectorioEstudiante.jsx
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './DirectorioEstudiante.css';



const CATEGORIAS = ['Cultura', 'Deportes', 'Tecnología', 'Social', 'Académico', 'Arte'];
const POR_PAGINA = 6;

function normalizar(texto = '') {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// soloLectura: el visitante ve el directorio sin poder solicitar ingreso.
export default function DirectorioEstudiante({ base = '', soloLectura = false }) {
  const [busqueda, setBusqueda] = useState('');
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState([]);
  const [estado, setEstado] = useState('activo');
  const [orden, setOrden] = useState('miembros');
  const [pagina, setPagina] = useState(1);
  const [clubSolicitud, setClubSolicitud] = useState(null);
  const [mensajePresentacion, setMensajePresentacion] = useState('');
  const [solicitudesEnviadas, setSolicitudesEnviadas] = useState([]);
  const [mensajeResultado, setMensajeResultado] = useState('');
  const [clubes, setClubes] = useState([]);
  const [errorSolicitud, setErrorSolicitud] = useState('');

  useEffect(() => {
    _cargarClubes();
  }, []);

  // Clubes del directorio y, si hay sesión, los clubes donde ya es miembro o tiene una solicitud pendiente
  const _cargarClubes = async () => {
    try {
      const respuesta = await axios.get('/api/v1/clubs');
      setClubes(respuesta.data.data);
      if (!soloLectura) {
        const propios = await axios.get('/api/v1/memberships/me');
        setSolicitudesEnviadas(propios.data.data.filter((item) => item.estado !== 'rechazada').map((item) => item.slug));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const clubesFiltrados = useMemo(() => {
    const termino = normalizar(busqueda.trim());
    const resultado = clubes.filter((club) => {
      const coincideTexto = !termino || normalizar(`${club.nombre} ${club.categoria}`).includes(termino);
      const coincideCategoria = categoriasSeleccionadas.length === 0 || categoriasSeleccionadas.includes(club.categoria);
      const coincideEstado = estado === 'todos' || club.estado === estado;
      return coincideTexto && coincideCategoria && coincideEstado;
    });

    resultado.sort((a, b) => {
      if (orden === 'nombre') return a.nombre.localeCompare(b.nombre, 'es');
      if (orden === 'actividades') return b.actividades - a.actividades;
      return b.miembros - a.miembros;
    });
    return resultado;
  }, [clubes, busqueda, categoriasSeleccionadas, estado, orden]);

  const totalPaginas = Math.max(1, Math.ceil(clubesFiltrados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const clubesVisibles = clubesFiltrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);
  const cantidadActivos = clubes.filter((club) => club.estado === 'activo').length;

  function cambiarCategoria(categoria) {
    setCategoriasSeleccionadas((actuales) =>
      actuales.includes(categoria)
        ? actuales.filter((item) => item !== categoria)
        : [...actuales, categoria]
    );
    setPagina(1);
  }

  function limpiarFiltros() {
    setBusqueda('');
    setCategoriasSeleccionadas([]);
    setEstado('activo');
    setOrden('miembros');
    setPagina(1);
  }

  function abrirSolicitud(club) {
    setClubSolicitud(club);
    setMensajePresentacion('');
    setMensajeResultado('');
    setErrorSolicitud('');
  }

  // Se guarda la solicitud en la base de datos (si el club es de ingreso abierto, entra de inmediato)
  const enviarSolicitud = async (event) => {
    event.preventDefault();
    if (!clubSolicitud) return;
    try {
      const respuesta = await axios.post(`/api/v1/clubs/${clubSolicitud.slug}/requests`, { mensaje: mensajePresentacion });
      setSolicitudesEnviadas((actuales) => [...new Set([...actuales, clubSolicitud.id])]);
      setMensajeResultado(`${respuesta.data.message} (${clubSolicitud.nombre})`);
      setClubSolicitud(null);
      _cargarClubes();
    } catch (error) {
      setErrorSolicitud(error.response?.data?.message || 'No se pudo enviar la solicitud.');
    }
  };

  return (
    <div className="directorio-estudiante">
      <div className="de-container">
        <div className="de-breadcrumb"><span>Inicio</span><span className="de-breadcrumb-separator">·</span><span>Directorio</span></div>

        <section className="de-heading-row" aria-labelledby="de-title">
          <div>
            <h1 id="de-title">Directorio de clubes</h1>
            <p className="de-subtitle">
              {estado === 'activo' && categoriasSeleccionadas.length === 0 && !busqueda.trim()
                ? `${cantidadActivos} clubes activos en la universidad.`
                : `${clubesFiltrados.length} ${clubesFiltrados.length === 1 ? 'club encontrado' : 'clubes encontrados'}.`}
            </p>
          </div>
          <div className="de-tools-row">
            <label className="de-search" aria-label="Buscar clubes">
              <span className="de-search-icon" aria-hidden="true">⌕</span>
              <input
                value={busqueda}
                onChange={(event) => { setBusqueda(event.target.value); setPagina(1); }}
                placeholder="Busca por nombre: «Robótica»"
              />
              {busqueda && <button type="button" className="de-search-clear" onClick={() => { setBusqueda(''); setPagina(1); }} aria-label="Borrar búsqueda">×</button>}
            </label>
            <label className="de-sort-control">
              <span className="de-sr-only">Ordenar clubes</span>
              <select value={orden} onChange={(event) => { setOrden(event.target.value); setPagina(1); }}>
                <option value="miembros">Ordenar: más miembros</option>
                <option value="actividades">Ordenar: más actividades</option>
                <option value="nombre">Ordenar: nombre A-Z</option>
              </select>
            </label>
          </div>
        </section>

        <section className="de-filters" aria-label="Filtros de clubes">
          <div className="de-category-filters">
            <button type="button" className={`de-category-chip de-chip-all ${categoriasSeleccionadas.length === 0 ? 'selected' : ''}`} onClick={() => { setCategoriasSeleccionadas([]); setPagina(1); }}>Todas</button>
            {CATEGORIAS.map((categoria) => (
              <button
                key={categoria}
                type="button"
                className={`de-category-chip de-chip-${normalizar(categoria).replace(/\s/g, '-')} ${categoriasSeleccionadas.includes(categoria) ? 'selected' : ''}`}
                aria-pressed={categoriasSeleccionadas.includes(categoria)}
                onClick={() => cambiarCategoria(categoria)}
              >
                {categoria}
              </button>
            ))}
            <label className="de-status-filter">
              <span className="de-sr-only">Estado del club</span>
              <select value={estado} onChange={(event) => { setEstado(event.target.value); setPagina(1); }}>
                <option value="todos">Estado: todos</option>
                <option value="activo">Estado: activo</option>
                <option value="receso">Estado: en receso</option>
                <option value="inactivo">Estado: inactivo</option>
              </select>
            </label>
          </div>

          {(categoriasSeleccionadas.length > 0 || estado !== 'activo' || busqueda.trim()) && (
            <div className="de-active-filters">
              <span>Filtros activos:</span>
              {categoriasSeleccionadas.map((categoria) => (
                <button type="button" key={categoria} className={`de-filter-tag de-filter-${normalizar(categoria).replace(/\s/g, '-')}`} onClick={() => cambiarCategoria(categoria)}>
                  {categoria} <span aria-hidden="true">×</span>
                </button>
              ))}
              {estado !== 'activo' && <span className="de-filter-tag de-filter-state">Estado: {estado === 'todos' ? 'todos' : estado === 'receso' ? 'en receso' : 'inactivo'}</span>}
              {busqueda.trim() && <span className="de-filter-tag de-filter-query">Texto: {busqueda.trim()}</span>}
              <button type="button" className="de-clear-filters" onClick={limpiarFiltros}>Limpiar todo</button>
            </div>
          )}
        </section>

        {clubesVisibles.length > 0 ? (
          <section className="de-clubs-grid" aria-label="Resultados del directorio">
            {clubesVisibles.map((club) => {
              const solicitudEnviada = solicitudesEnviadas.includes(club.id);
              return (
                <article className="de-club-card" key={club.id}>
                  <div className={`de-club-banner de-banner-${club.color}`} aria-hidden="true" />
                  <div className={`de-club-avatar de-avatar-${club.color}`}>{club.iniciales}</div>
                  <div className="de-club-card-content">
                    <div className="de-club-title-row">
                      <h2>{club.nombre}</h2>
                      {club.estado !== 'activo' && <span className={`de-state-badge de-state-${club.estado}`}>{club.estado === 'receso' ? 'En receso' : 'Inactivo'}</span>}
                    </div>
                    <span className={`de-category-label de-label-${club.color}`}>{club.categoria}</span>
                    <p className="de-club-meta">
                      {club.miembros} miembros <span>·</span> {club.actividades} {club.actividades === 1 ? 'actividad vigente' : 'actividades vigentes'}
                    </p>
                    <div className="de-club-actions">
                      <Link to={`${base}/clubes/${club.slug}`} className="de-btn de-btn-primary">Ver ficha</Link>
                      {!soloLectura && <button
                        type="button"
                        className="de-btn de-btn-outline"
                        onClick={() => abrirSolicitud(club)}
                        disabled={solicitudEnviada || club.estado !== 'activo'}
                      >
                        {solicitudEnviada ? 'Solicitud enviada' : club.estado !== 'activo' ? 'No disponible' : 'Solicitar'}
                      </button>}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <section className="de-empty-state">
            <div className="de-empty-icon" aria-hidden="true">?</div>
            <h2>Ningún club coincide con tu búsqueda</h2>
            <p>Prueba con otro término o quita los filtros de categoría.</p>
            <button type="button" className="de-btn de-btn-outline" onClick={limpiarFiltros}>Limpiar filtros</button>
          </section>
        )}

        <div className="de-list-footer">
          <p>Mostrando {clubesVisibles.length ? (paginaActual - 1) * POR_PAGINA + 1 : 0}–{Math.min(paginaActual * POR_PAGINA, clubesFiltrados.length)} de {clubesFiltrados.length} clubes</p>
          {clubesFiltrados.length > POR_PAGINA && (
            <nav className="de-pagination" aria-label="Paginación del directorio">
              <button type="button" onClick={() => setPagina((actual) => Math.max(1, actual - 1))} disabled={paginaActual === 1} aria-label="Página anterior">‹</button>
              {Array.from({ length: totalPaginas }, (_, index) => index + 1).map((numero) => (
                <button type="button" key={numero} className={paginaActual === numero ? 'current' : ''} onClick={() => setPagina(numero)} aria-current={paginaActual === numero ? 'page' : undefined}>{numero}</button>
              ))}
              <button type="button" onClick={() => setPagina((actual) => Math.min(totalPaginas, actual + 1))} disabled={paginaActual === totalPaginas} aria-label="Página siguiente">›</button>
            </nav>
          )}
        </div>
      </div>

      {clubSolicitud && (
        <div className="de-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setClubSolicitud(null); }}>
          <section className="de-request-modal" role="dialog" aria-modal="true" aria-labelledby="de-modal-title">
            <button type="button" className="de-modal-close" onClick={() => setClubSolicitud(null)} aria-label="Cerrar ventana">×</button>
            <div className={`de-modal-club-avatar de-avatar-${clubSolicitud.color}`}>{clubSolicitud.iniciales}</div>
            <div className="de-modal-heading">
              <h2 id="de-modal-title">{clubSolicitud.nombre}</h2>
              <p>{clubSolicitud.categoria} <span>·</span> {clubSolicitud.miembros} miembros</p>
            </div>
            {clubSolicitud.ingresoAbierto ? (
              <div className="de-modal-info de-modal-success">El ingreso es inmediato; al confirmar quedarás registrado como miembro y podrás ver el tablón del club.</div>
            ) : (
              <div className="de-modal-info de-modal-warning">Este club revisa cada solicitud. Recibirás un aviso cuando la directiva responda.</div>
            )}
            <form onSubmit={enviarSolicitud}>
              <label className="de-message-label" htmlFor="de-mensaje-presentacion">Mensaje de presentación <span>(opcional)</span></label>
              <textarea
                id="de-mensaje-presentacion"
                rows="4"
                maxLength={300}
                value={mensajePresentacion}
                onChange={(event) => setMensajePresentacion(event.target.value)}
                placeholder="Cuéntales brevemente por qué te interesa formar parte del club..."
              />
              <div className="de-modal-bottom-row">
                <span>{mensajePresentacion.length}/300 caracteres</span>
                {errorSolicitud && <p role="alert" style={{ color: '#B4322B' }}>{errorSolicitud}</p>}
                <div className="de-modal-actions">
                  <button type="button" className="de-btn de-btn-quiet" onClick={() => setClubSolicitud(null)}>Cancelar</button>
                  <button type="submit" className="de-btn de-btn-primary">{clubSolicitud.ingresoAbierto ? 'Unirme al club' : 'Enviar solicitud'}</button>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}

      {mensajeResultado && (
        <div className="de-toast" role="status">
          <span>{mensajeResultado}</span>
          <button type="button" onClick={() => setMensajeResultado('')} aria-label="Cerrar aviso">×</button>
        </div>
      )}
    </div>
  );
}
