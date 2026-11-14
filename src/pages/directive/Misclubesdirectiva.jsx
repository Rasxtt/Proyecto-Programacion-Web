// src/pages/directive/Misclubesdirectiva.jsx

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './Misclubesdirectiva.css';

export default function Misclubesdirectiva() {
  const navigate = useNavigate();

  const [clubes, setClubes] = useState([]);
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    _cargarClubes();
  }, []);

  // Clubes donde el usuario logueado tiene un cargo de directiva
  const _cargarClubes = async () => {
    try {
      const sesion = await axios.get('/api/v1/sessions');
      setNombreUsuario(sesion.data.data.user.nombre);
      const respuesta = await axios.get('/api/v1/clubs/managed');
      setClubes(respuesta.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="mis-clubes-page">
      {/* Breadcrumbs */}
      <div className="page-breadcrumbs">Inicio · Mis clubes</div>

      {/* Encabezado */}
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Clubes que administro</h1>
          <p className="page-subtitle">
            {nombreUsuario} · directiva en {clubes.length} {clubes.length === 1 ? 'club' : 'clubes'}
          </p>
        </div>

        <Link to="/directiva/registrar-club" className="btn-purple">
          Registrar nuevo club
        </Link>
      </div>

      {cargando && <p>Cargando…</p>}
      {!cargando && clubes.length === 0 && <p>Todavía no administras ningún club.</p>}

      {/* Grid de Tarjetas */}
      <div className="clubs-grid">
        {clubes.map((club) => (
          <div className="club-card" key={club.id}>
            <div className="club-card-banner">
              <div className="club-avatar">{club.codigo}</div>
            </div>
            <div className="club-card-body">
              <div className="club-title-row">
                <h2 className="club-name">{club.nombre}</h2>
                <span className={`status-badge ${club.estado}`}>
                  {club.estadoNombre}
                </span>
              </div>
              <span className="tag-badge">{club.categoria}</span>

              {/* Métricas */}
              <div className="club-metrics">
                <div className="metric-box">
                  <div className="metric-num">{club.miembros}</div>
                  <span className="metric-label">miembros</span>
                </div>
                <div className="metric-box">
                  <div className="metric-num">{club.actividades}</div>
                  <span className="metric-label">actividades vigentes</span>
                </div>
                <div className="metric-box cyan">
                  <div className="metric-num">{club.solicitudes}</div>
                  <span className="metric-label">solicitudes</span>
                </div>
              </div>

              {/* Botones de Acción */}
              <div className="club-card-actions">
                <button
                  type="button"
                  className="btn-purple"
                  onClick={() => navigate(`/directiva/club/${club.id}`)}
                >
                  Administrar club
                </button>
                <Link
                  to={`/directiva/clubes/${club.id}`}
                  className="btn-purple-outline"
                >
                  Ver ficha pública
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Banner Inferior */}
      <div className="banner-leader">
        <div>
          <h4>¿Lideras otra agrupación?</h4>
          <p>
            Registra un club nuevo con su ficha, su modalidad de ingreso y sus actividades. Bienestar Estudiantil revisa el registro antes de publicarlo.
          </p>
        </div>

        <Link to="/directiva/registrar-club" className="btn-purple">
          Registrar mi club
        </Link>
      </div>
    </div>
  );
}