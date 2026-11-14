// src/pages/visitante/FichaPublicaClub.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useParams, useLocation } from 'react-router-dom';
import './FichaPublicaClub.css';
// HU6 - anuncios del tablón con visibilidad pública
import { fechaCorta } from '../tablon/datosTablon';
import { EtiquetaPrioridad } from '../tablon/ComponentesTablon';

export default function FichaPublicaClub({ visitante = false }) {
  const { id } = useParams();
  const location = useLocation();

  // 1. Identificar si estamos en una vista de listado/directorio público
  const esVistaDirectorio =
    location.pathname === '/visitante/directorio' ||
    location.pathname === '/directorio' ||
    location.pathname === '/catalogo';

  const [search, setSearch] = useState('');
  const [categoria, setCategoria] = useState('Todas');

  // ID (slug) del club solicitado
  const currentClubId = id || 'robotica';

  // 2. Datos desde la API: el club, sus anuncios públicos (HU6) y, para el listado, todos los clubes
  const [clubData, setClubData] = useState(null);
  const [anunciosPublicos, setAnunciosPublicos] = useState([]);
  const [clubesCompletos, setClubesCompletos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    _cargarDatos();
  }, [currentClubId, esVistaDirectorio]);

  const _cargarDatos = async () => {
    setCargando(true);
    try {
      if (esVistaDirectorio) {
        const respuesta = await axios.get('/api/v1/clubs');
        setClubesCompletos(respuesta.data.data);
      } else {
        const respuesta = await axios.get('/api/v1/clubs/' + currentClubId);
        setClubData(respuesta.data.data);
        const anuncios = await axios.get(`/api/v1/clubs/${currentClubId}/announcements/public`);
        setAnunciosPublicos(anuncios.data.data);
      }
    } catch (error) {
      console.error(error);
      setClubData(null);
    } finally {
      setCargando(false);
    }
  };

  // Solicitar ingreso desde la ficha (estudiante con sesión)
  const _solicitarIngreso = async () => {
    try {
      const respuesta = await axios.post(`/api/v1/clubs/${currentClubId}/requests`, { mensaje: '' });
      setMensaje(respuesta.data.message);
    } catch (error) {
      setMensaje(error.response?.data?.message || 'No se pudo enviar la solicitud.');
    }
  };

  if (cargando) return <div className="visitante-page-container"><p>Cargando…</p></div>;

  // 3. SI NO ES LA VISTA DE DIRECTORIO GENERAL -> RENDERIZAR FICHA DETALLADA DEL CLUB
  if (!esVistaDirectorio) {
    if (!clubData) {
      return <div className="visitante-page-container"><h1 className="ficha-title">Club no encontrado</h1><p>El club que buscas no existe.</p></div>;
    }

    return (
      <div className="visitante-page-container">
        {/* Banner de portada */}
        <div className="ficha-portada-banner">
          <span className="portada-watermark-text">portada del club 1920×210</span>
          <div className="ficha-avatar-circle">{clubData.codigo}</div>
        </div>

        {/* Encabezado e información */}
        <div className="ficha-header-row">
          <div>
            <h1 className="ficha-title">{clubData.nombre}</h1>
            <div className="ficha-meta-row">
              <span className="ficha-tag-blue">{clubData.categoria}</span>
              <span className="ficha-meta-text">
                {clubData.miembros} miembros · {clubData.actividadesVigentes} actividades vigentes · desde {clubData.desde} · {clubData.lugar}
              </span>
            </div>
          </div>
          <div className="ficha-header-actions">
            <button type="button" className="btn-share-outline">Compartir ficha</button>
            {visitante ? (
              <a href="/login" className="btn-solicitar-purple" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                Inicia sesión para solicitar ingreso
              </a>
            ) : (
              <button type="button" className="btn-solicitar-purple" onClick={_solicitarIngreso}>Solicitar ingreso</button>
            )}
          </div>
        </div>

        {mensaje && <p className="contacto-text" role="status" style={{ margin: '0 0 16px' }}>{mensaje}</p>}

        {/* Contenido principal */}
        <div className="ficha-content-grid">
          <div>
            <h3 className="ficha-section-title">Sobre el club</h3>
            <p className="ficha-description">{clubData.descripcion}</p>

            {/* HU6 - anuncios públicos del tablón */}
            {anunciosPublicos.length > 0 && (
              <>
                <h3 className="ficha-section-title">Anuncios del club</h3>
                <div className="ficha-anuncios">
                  {anunciosPublicos.map((anuncio) => (
                    <div key={anuncio.id} className="ficha-anuncio">
                      <div className="ficha-anuncio-top">
                        <EtiquetaPrioridad prioridad={anuncio.prioridad} />
                        <span>{fechaCorta(anuncio.fecha)}</span>
                      </div>
                      <h4>{anuncio.titulo}</h4>
                      <p>{anuncio.contenido}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            <h3 className="ficha-section-title">Galería</h3>
            <div className="ficha-galeria-grid">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <div className="ficha-photo-box" key={num}>
                  <span className="photo-placeholder-text">foto {num}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="ficha-section-title">Actividades vigentes</h3>
            <div className="sidebar-activities-list">
              {clubData.actividadesLista.length > 0 ? (
                clubData.actividadesLista.map((act) => (
                  <div className="activity-card-item" key={act.id}>
                    <div className="activity-left-info">
                      <div className="activity-date-badge">
                        <span className="month">{act.mes}</span>
                        <span className="day">{act.dia}</span>
                      </div>
                      <div className="activity-details">
                        <h4>{act.titulo}</h4>
                        <p>{act.lugar}</p>
                      </div>
                    </div>
                    <span className="status-badge-publicada">Publicada</span>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: '13px', color: '#64748b' }}>No hay actividades vigentes publicadas por el momento.</p>
              )}
            </div>

            <div className="contacto-card">
              <div className="contacto-title">CONTACTO</div>
              <p className="contacto-text">{clubData.correo}</p>
              <p className="contacto-text">{clubData.instagram} · {clubData.lugar}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. VISTA DE DIRECTORIO / CATÁLOGO PÚBLICO DE TARJETAS

  const clubesFiltrados = clubesCompletos.filter((club) => {
    const coincideCategoria = categoria === 'Todas' || club.categoria === categoria;
    const coincideBusqueda = club.nombre.toLowerCase().includes(search.toLowerCase());
    return coincideCategoria && coincideBusqueda;
  });

  return (
    <div className="visitante-page-container">
      <div className="directorio-header">
        <h1 className="directorio-title">Directorio de Clubes</h1>
        <p className="directorio-subtitle">
          Explora las agrupaciones estudiantiles de la Universidad de Lima y únete a la que más te apasione.
        </p>
        <div className="directorio-filters">
          <input
            type="text"
            placeholder="Buscar por nombre de club..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className="category-select">
            <option value="Todas">Todas las categorías</option>
            <option value="Tecnología">Tecnología</option>
            <option value="Arte">Arte</option>
            <option value="Deportes">Deportes</option>
          </select>
        </div>
      </div>

      <div className="directorio-grid">
        {clubesFiltrados.map((club) => (
          <div key={club.id} className="public-club-card">
            <div className="card-banner">
              <div className="card-avatar">{club.codigo}</div>
            </div>
            <div className="card-body">
              <div className="card-top-info">
                <h3 className="card-title">{club.nombre}</h3>
                <span className="card-badge">{club.categoria}</span>
              </div>
              <p className="card-desc">{club.descripcion}</p>
              <div className="card-footer-row">
                <span className="card-stats">
                  {club.miembros} miembros · {club.actividadesVigentes} actividades
                </span>
                <Link to={`/visitante/clubes/${club.id}`} className="btn-view-card">
                  Ver ficha pública
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}