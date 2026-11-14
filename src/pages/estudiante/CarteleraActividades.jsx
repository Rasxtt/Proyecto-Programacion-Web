import React, { useState } from 'react';
import { useActividades } from '../actividades/ActividadesContext';
import { categoriasActividades, fechaHoy, normalizarActividad, tiposActividades } from '../actividades/datosActividades';
import { TarjetaActividad } from '../actividades/ComponentesActividades';

export default function CarteleraActividades({ base = '' }) {
  const { actividades, clubes } = useActividades();
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [club, setClub] = useState('todos');
  const [tipo, setTipo] = useState('todos');
  // Por defecto se muestran las actividades de hoy en adelante
  const [periodo, setPeriodo] = useState('proximas');
  const [pagina, setPagina] = useState(1);
  const resultado = actividades.filter((actividad) => actividad.estado !== 'Borrador'
    && normalizarActividad(`${actividad.titulo} ${clubes[actividad.clubId]?.nombre}`).includes(normalizarActividad(busqueda.trim()))
    && (categoria === 'Todas' || clubes[actividad.clubId]?.categoria === categoria)
    && (club === 'todos' || actividad.clubId === club)
    && (tipo === 'todos' || actividad.tipo === tipo)
    && (periodo === 'todos' || actividad.fecha >= fechaHoy()));
  const paginas = Math.max(1, Math.ceil(resultado.length / 6));
  const actual = Math.min(pagina, paginas);
  const visibles = resultado.slice((actual - 1) * 6, actual * 6);
  function filtrar(setter, valor) { setter(valor); setPagina(1); }
  function limpiar() { setBusqueda(''); setCategoria('Todas'); setClub('todos'); setTipo('todos'); setPeriodo('proximas'); setPagina(1); }

  return <div className="act-page"><div className="act-container act-cartelera">
    <p className="act-breadcrumb">Inicio · Cartelera</p>
    <div className="act-heading"><div><h1>Cartelera de actividades</h1><p>{resultado.length} actividades en {new Set(resultado.map((actividad) => actividad.clubId)).size} clubes.</p></div>
      <div className="act-tools"><input type="search" aria-label="Buscar una actividad" placeholder="Busca una actividad" value={busqueda} onChange={(event) => filtrar(setBusqueda, event.target.value)} />
        <select aria-label="Filtrar por club" value={club} onChange={(event) => filtrar(setClub, event.target.value)}><option value="todos">Club: todos</option>{Object.entries(clubes).map(([id, datos]) => <option key={id} value={id}>{datos.nombre}</option>)}</select>
        <select aria-label="Filtrar por tipo" value={tipo} onChange={(event) => filtrar(setTipo, event.target.value)}><option value="todos">Tipo: todos</option>{tiposActividades.map((valor) => <option key={valor}>{valor}</option>)}</select>
        <select aria-label="Filtrar por fechas" value={periodo} onChange={(event) => filtrar(setPeriodo, event.target.value)}><option value="proximas">Próximas</option><option value="todos">Todas las fechas</option></select>
      </div>
    </div>
    <div className="act-categories" aria-label="Categorías de actividad">{categoriasActividades.map((valor) => <button type="button" key={valor} className={`act-category act-category-${normalizarActividad(valor)}${categoria === valor ? ' active' : ''}`} aria-pressed={categoria === valor} onClick={() => filtrar(setCategoria, valor)}>{valor}</button>)}</div>
    {visibles.length ? <div className="act-catalog-grid">{[0, 1, 2].map((columna) => <div className="act-catalog-column" key={columna}>{visibles.filter((_, indice) => indice % 3 === columna).map((actividad) => <TarjetaActividad key={actividad.id} actividad={actividad} ruta={`${base}/actividades/${actividad.id}`} />)}</div>)}</div> : <section className="act-panel act-empty"><div><h2>Ninguna actividad coincide con tu búsqueda</h2><p>Prueba con otro término o quita los filtros.</p></div><button className="act-btn act-btn-outline" type="button" onClick={limpiar}>Limpiar filtros</button></section>}
    {paginas > 1 && <nav className="act-pagination" aria-label="Páginas de actividades"><span>Mostrando {(actual - 1) * 6 + 1}–{Math.min(actual * 6, resultado.length)} de {resultado.length}</span><button type="button" disabled={actual === 1} onClick={() => setPagina(actual - 1)} aria-label="Página anterior">‹</button>{Array.from({ length: paginas }, (_, indice) => <button type="button" key={indice} aria-current={actual === indice + 1 ? 'page' : undefined} onClick={() => setPagina(indice + 1)}>{indice + 1}</button>)}<button type="button" disabled={actual === paginas} onClick={() => setPagina(actual + 1)} aria-label="Página siguiente">›</button></nav>}
  </div></div>;
}
