// src/partials/NavBarVisitante.jsx

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './NavBarVisitante.css';

export default function NavBarVisitante() {
  const location = useLocation();

  return (
    <header className="navbar-visitante">
      <div className="navbar-visitante-left">
        <Link to="/" reloadDocument className="navbar-brand">
          Vida Universitaria
        </Link>

        <nav className="navbar-links">
          <Link
            to="/"
            reloadDocument
            className={`nav-item-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Inicio
          </Link>
          <Link
            to="/visitante/directorio"
            className={`nav-item-link ${location.pathname.startsWith('/visitante/directorio') || location.pathname.startsWith('/visitante/clubes') || location.pathname === '/visitante' ? 'active' : ''}`}
          >
            Directorio
          </Link>
          <Link
            to="/visitante/cartelera"
            className={`nav-item-link ${location.pathname.startsWith('/visitante/cartelera') || location.pathname.startsWith('/visitante/actividades') ? 'active' : ''}`}
          >
            Cartelera
          </Link>
          {/* El visitante no puede registrar clubes: se recarga la página para que
              el servidor muestre el error 404, igual que en las páginas .ejs. */}
          <Link
            to="/registrar-club"
            reloadDocument
            className="nav-item-link"
          >
            Registrar mi club
          </Link>
        </nav>
      </div>

      <div className="navbar-visitante-right">
        <Link to="/login" reloadDocument className="btn-login-link">
          Iniciar sesión
        </Link>
        <Link to="/registro" reloadDocument className="btn-register-solid">
          Crear cuenta
        </Link>
      </div>
    </header>
  );
}
