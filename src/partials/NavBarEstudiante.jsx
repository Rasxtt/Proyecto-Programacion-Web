// src/partials/NavBarEstudiante.jsx

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useLocation } from 'react-router-dom';
import './NavBarEstudiante.css';

function obtenerIniciales(nombre = '') {
  return nombre
    .replace(/\./g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join('');
}

export default function NavBarEstudiante({ avisos = 3 }) {
  // Usuario logueado (API de sesión)
  const [nombre, setNombre] = useState('');

  useEffect(() => {
    axios.get('/api/v1/sessions')
      .then((respuesta) => setNombre(respuesta.data.data.user.nombreCorto))
      .catch(() => setNombre(''));
  }, []);

  const location = useLocation();
  // HU6 - el tablón (/clubes/:id/tablon) se abre desde "Mis clubes", así que se marca esa pestaña.
  const enTablon = location.pathname.includes('/tablon');

  return (
    <header className="navbar-visitante">
      <div className="navbar-visitante-left">
        {/* // h5 - desarrollo del regreso al inicio del estudiante desde las vistas de inscripción. */}
          <Link to="/estudiante" className="navbar-brand">
          Vida Universitaria
        </Link>

        <nav className="navbar-links">
          <Link
            to="/directorio"
            className={`nav-item-link ${location.pathname.startsWith('/directorio') || (location.pathname.startsWith('/clubes') && !enTablon) ? 'active' : ''}`}
          >
            Directorio
          </Link>
          {/* // h5 - desarrollo del indicador activo de Cartelera durante la inscripción. */}
          <Link
            to="/cartelera"
            className={`nav-item-link ${location.pathname === '/cartelera' || location.pathname === '/inscripciones' || location.pathname.startsWith('/actividades') ? 'active' : ''}`}
          >
            Cartelera
          </Link>
          <Link
            to="/mis-clubes"
            className={`nav-item-link ${location.pathname.startsWith('/mis-clubes') || enTablon ? 'active' : ''}`}
          >
            Mis clubes
          </Link>
          <Link
            to="/mis-inscripciones"
            className={`nav-item-link ${location.pathname.startsWith('/mis-inscripciones') ? 'active' : ''}`}
          >
            Mis inscripciones
          </Link>
        </nav>
      </div>

      <div className="navbar-visitante-right">
        <Link to="/avisos" className="navbar-avisos">
          Avisos · {avisos}
        </Link>

        <Link to="/miCuenta" reloadDocument className="navbar-usuario">
          <span className="navbar-avatar" aria-hidden="true">
            {obtenerIniciales(nombre)}
          </span>
          <span className="navbar-usuario-nombre">{nombre}</span>
        </Link>
        <a href="/logout" className="navbar-avisos">Cerrar sesión</a>
      </div>
    </header>
  );
}
