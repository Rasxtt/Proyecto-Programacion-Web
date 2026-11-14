import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, NavLink, useParams } from 'react-router-dom';
import './MiembrosClubDirectiva.css';

function obtenerIniciales(nombre) {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase();
}

function formatearFecha(fechaISO) {
  if (!fechaISO) return '-';
  const [anio, mes, dia] = fechaISO.split('-');
  return `${dia}/${mes}/${anio}`;
}

export default function MiembrosClubDirectiva() {
  const { id } = useParams();
  const idClub = id || 'robotica';
  const rutaClub = `/directiva/club/${idClub}`;

  const [miembros, setMiembros] = useState([]);
  const [rolesDisponibles, setRolesDisponibles] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [rolFiltro, setRolFiltro] = useState('Todos');
  const [fechaDesde, setFechaDesde] = useState('');
  const [miembroParaEditar, setMiembroParaEditar] = useState(null);
  const [nuevoRol, setNuevoRol] = useState('Miembro');
  const [miembroParaRetirar, setMiembroParaRetirar] = useState(null);
  const [motivoRetiro, setMotivoRetiro] = useState('');
  const [mensajeResultado, setMensajeResultado] = useState('');
  const [tipoResultado, setTipoResultado] = useState('exito');

  useEffect(() => {
    _cargarMiembros();
  }, [idClub]);

  // Miembros del club y roles internos (catálogo), desde la base de datos
  const _cargarMiembros = async () => {
    try {
      const respuesta = await axios.get(`/api/v1/clubs/${idClub}/members`);
      setMiembros(respuesta.data.data);
      const catalogos = await axios.get('/api/v1/catalogs');
      setRolesDisponibles(catalogos.data.data.rolesMiembro.map((rol) => rol.name));
    } catch (error) {
      mostrarResultado(error.response?.data?.message || 'No se pudieron cargar los miembros.', 'error');
    }
  };

  const miembrosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLocaleLowerCase('es');

    return miembros.filter((miembro) => {
      const coincideTexto =
        miembro.nombre.toLocaleLowerCase('es').includes(texto) ||
        miembro.carrera.toLocaleLowerCase('es').includes(texto);
      const coincideRol = rolFiltro === 'Todos' || miembro.rol === rolFiltro;
      const coincideFecha = !fechaDesde || miembro.ingreso >= fechaDesde;

      return coincideTexto && coincideRol && coincideFecha;
    });
  }, [miembros, busqueda, rolFiltro, fechaDesde]);

  function mostrarResultado(texto, tipo = 'exito') {
    setMensajeResultado(texto);
    setTipoResultado(tipo);
  }

  function abrirEdicionRol(miembro) {
    setMiembroParaEditar(miembro);
    setNuevoRol(miembro.rol);
    setMensajeResultado('');
  }

  // Presidencia y vicepresidencia son cargos únicos: el servidor pasa a "Miembro" a quien lo tenía
  async function guardarRol(event) {
    event.preventDefault();
    if (!miembroParaEditar) return;
    try {
      await axios.put(`/api/v1/memberships/${miembroParaEditar.id}/role`, { rol: nuevoRol });
      mostrarResultado(`Se actualizó el rol de ${miembroParaEditar.nombre}.`);
      setMiembroParaEditar(null);
      _cargarMiembros();
    } catch (error) {
      mostrarResultado(error.response?.data?.message || 'No se pudo cambiar el rol.', 'error');
    }
  }

  function abrirRetiro(miembro) {
    setMiembroParaRetirar(miembro);
    setMotivoRetiro('');
    setMensajeResultado('');
  }

  // Retira al miembro con el motivo (queda registrado en la base de datos)
  async function confirmarRetiro(event) {
    event.preventDefault();
    if (!miembroParaRetirar || !motivoRetiro.trim()) return;
    try {
      await axios.put(`/api/v1/memberships/${miembroParaRetirar.id}/remove`, { motivo: motivoRetiro.trim() });
      mostrarResultado(`${miembroParaRetirar.nombre} fue retirado del club.`);
      setMiembroParaRetirar(null);
      setMotivoRetiro('');
      _cargarMiembros();
    } catch (error) {
      mostrarResultado(error.response?.data?.message || 'No se pudo retirar al miembro.', 'error');
    }
  }

  function limpiarFiltros() {
    setBusqueda('');
    setRolFiltro('Todos');
    setFechaDesde('');
  }

  function exportarLista() {
    const filas = [
      ['Miembro', 'Carrera', 'Fecha de ingreso', 'Rol interno', 'Asistencia'],
      ...miembrosFiltrados.map((miembro) => [
        miembro.nombre,
        miembro.carrera,
        formatearFecha(miembro.ingreso),
        miembro.rol,
        `${miembro.asistencia} de ${miembro.actividades} actividades`
      ])
    ];
    const contenidoCSV = filas
      .map((fila) => fila.map((valor) => `"${String(valor).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const archivo = new Blob(['\uFEFF' + contenidoCSV], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = 'miembros-club.csv';
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
  }

  const cantidadDirectiva = miembros.filter((miembro) => miembro.rol !== 'Miembro').length;

  return (
    <div className="miembros-page">
      <div className="miembros-club-subnav">
        <div className="miembros-club-subnav-left">
          <div className="miembros-club-avatar" aria-hidden="true">RB</div>
          <span className="miembros-club-name">Club de Robótica</span>

          <nav className="miembros-club-tabs" aria-label="Navegación del club">
            <NavLink to={rutaClub} end className={({ isActive }) =>
              `miembros-club-tab ${isActive ? 'active' : ''}`
            }>Perfil</NavLink>
            <Link to={`${rutaClub}#imagenes`} className="miembros-club-tab">Imágenes</Link>
            <Link to={`${rutaClub}#ingreso`} className="miembros-club-tab">Ingreso</Link>
            <NavLink to={`${rutaClub}/solicitudes`} className={({ isActive }) =>
              `miembros-club-tab ${isActive ? 'active' : ''}`
            }>Solicitudes</NavLink>
            <NavLink to={`${rutaClub}/miembros`} className={({ isActive }) =>
              `miembros-club-tab ${isActive ? 'active' : ''}`
            }>Miembros</NavLink>
            <Link to={`${rutaClub}/actividades`} className="miembros-club-tab">Actividades</Link>
            <Link to={`${rutaClub}/tablon`} className="miembros-club-tab">Tablón</Link>
          </nav>
        </div>

        <Link to={`/clubes/${idClub}`} className="miembros-public-link">
          Ver ficha pública
        </Link>
      </div>

      <main className="miembros-content">
        <div className="miembros-breadcrumbs">
          Inicio · Mis clubes · Club de Robótica · Miembros
        </div>

        <div className="miembros-heading-row">
          <div>
            <h1>Miembros</h1>
            <p className="miembros-subtitle">
              {miembros.length} miembros de muestra · {cantidadDirectiva} cargos de directiva asignados
            </p>
          </div>

          <div className="miembros-filters" aria-label="Filtros de miembros">
            <label className="miembros-search-label">
              <span className="miembros-visually-hidden">Buscar por nombre o carrera</span>
              <input
                type="search"
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
                placeholder="Busca por nombre o carrera"
              />
            </label>

            <label className="miembros-filter-label">
              <span className="miembros-visually-hidden">Filtrar por rol interno</span>
              <select value={rolFiltro} onChange={(event) => setRolFiltro(event.target.value)}>
                <option value="Todos">Rol: todos</option>
                {rolesDisponibles.map((rol) => (
                  <option key={rol} value={rol}>{rol}</option>
                ))}
              </select>
            </label>

            <label className="miembros-date-filter">
              <span>Ingreso desde</span>
              <input
                type="date"
                value={fechaDesde}
                onChange={(event) => setFechaDesde(event.target.value)}
                aria-label="Filtrar por fecha de ingreso desde"
              />
            </label>

            <button type="button" className="miembros-button miembros-button-outline" onClick={exportarLista}>
              Exportar lista
            </button>
          </div>
        </div>

        {mensajeResultado && (
          <div className={`miembros-feedback ${tipoResultado}`} role="status" aria-live="polite">
            {mensajeResultado}
          </div>
        )}

        <section className="miembros-table-card" aria-label="Listado de miembros del club">
          <div className="miembros-table-scroll">
            <table className="miembros-table">
              <thead>
                <tr>
                  <th>Miembro</th>
                  <th>Carrera</th>
                  <th>Ingreso</th>
                  <th>Rol interno</th>
                  <th>Asistencia</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {miembrosFiltrados.map((miembro) => (
                  <tr key={miembro.id}>
                    <td>
                      <div className="miembros-persona">
                        <span className="miembros-persona-avatar" aria-hidden="true">
                          {obtenerIniciales(miembro.nombre)}
                        </span>
                        <span className="miembros-persona-nombre">{miembro.nombre}</span>
                      </div>
                    </td>
                    <td>{miembro.carrera}</td>
                    <td>{formatearFecha(miembro.ingreso)}</td>
                    <td><span className={`miembros-role-badge ${miembro.rol === 'Miembro' ? 'role-default' : 'role-lead'}`}>{miembro.rol}</span></td>
                    <td>{miembro.asistencia} de {miembro.actividades} actividades</td>
                    <td>
                      <div className="miembros-row-actions">
                        <button type="button" className="miembros-action-link" onClick={() => abrirEdicionRol(miembro)}>
                          Cambiar rol
                        </button>
                        <button type="button" className="miembros-action-link danger" onClick={() => abrirRetiro(miembro)}>
                          Retirar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {miembrosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan="6" className="miembros-no-results-cell">
                      <div className="miembros-no-results">
                        <strong>No hay miembros que coincidan con los filtros</strong>
                        <span>Prueba con otro nombre, rol o fecha de ingreso.</span>
                        <button type="button" className="miembros-button miembros-button-outline" onClick={limpiarFiltros}>
                          Limpiar filtros
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="miembros-table-footer">
            <span>Mostrando {miembrosFiltrados.length} de {miembros.length} miembros de muestra</span>
            <span>Los datos se gestionan localmente en esta versión.</span>
          </div>
        </section>
      </main>

      {miembroParaEditar && (
        <div className="miembros-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setMiembroParaEditar(null);
        }}>
          <section className="miembros-modal" role="dialog" aria-modal="true" aria-labelledby="miembros-modal-rol-title">
            <div className="miembros-modal-heading">
              <div>
                <h2 id="miembros-modal-rol-title">Rol dentro del club</h2>
                <p>{miembroParaEditar.nombre} · {miembroParaEditar.carrera} · miembro desde {formatearFecha(miembroParaEditar.ingreso)}</p>
              </div>
              <button type="button" className="miembros-modal-close" aria-label="Cerrar" onClick={() => setMiembroParaEditar(null)}>×</button>
            </div>

            <form onSubmit={guardarRol}>
              <label className="miembros-form-label" htmlFor="miembros-nuevo-rol">Rol interno</label>
              <select id="miembros-nuevo-rol" className="miembros-modal-select" value={nuevoRol} onChange={(event) => setNuevoRol(event.target.value)}>
                {rolesDisponibles.map((rol) => <option value={rol} key={rol}>{rol}</option>)}
              </select>
              <p className="miembros-modal-hint">
                Los roles de Presidenta y Vicepresidente son únicos. Al asignarlos, se reemplaza el rol de quien lo ocupaba.
              </p>
              <div className="miembros-modal-actions">
                <button type="button" className="miembros-button miembros-button-muted" onClick={() => setMiembroParaEditar(null)}>Cancelar</button>
                <button type="submit" className="miembros-button miembros-button-primary">Guardar rol</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {miembroParaRetirar && (
        <div className="miembros-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setMiembroParaRetirar(null);
        }}>
          <section className="miembros-modal miembros-modal-danger" role="dialog" aria-modal="true" aria-labelledby="miembros-modal-retiro-title">
            <div className="miembros-modal-heading">
              <div>
                <h2 id="miembros-modal-retiro-title">Retirar del club</h2>
                <p>{miembroParaRetirar.nombre} perderá el acceso al tablón y se cancelarán sus inscripciones futuras.</p>
              </div>
              <button type="button" className="miembros-modal-close" aria-label="Cerrar" onClick={() => setMiembroParaRetirar(null)}>×</button>
            </div>

            <form onSubmit={confirmarRetiro}>
              <label className="miembros-form-label" htmlFor="miembros-motivo-retiro">Motivo (obligatorio)</label>
              <textarea
                id="miembros-motivo-retiro"
                className="miembros-modal-textarea"
                value={motivoRetiro}
                onChange={(event) => setMotivoRetiro(event.target.value)}
                placeholder="Escribe el motivo del retiro..."
                required
                rows="4"
              />
              <div className="miembros-warning-box">
                Esta acción no se puede deshacer desde esta vista de demostración. El estudiante podría solicitar ingreso nuevamente.
              </div>
              <div className="miembros-modal-actions">
                <button type="button" className="miembros-button miembros-button-muted" onClick={() => setMiembroParaRetirar(null)}>Volver</button>
                <button type="submit" className="miembros-button miembros-button-danger" disabled={!motivoRetiro.trim()}>
                  Retirar miembro
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
