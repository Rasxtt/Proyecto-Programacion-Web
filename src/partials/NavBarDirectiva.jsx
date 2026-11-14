// src/partials/NavBarDirective.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { NavLink, useLocation } from 'react-router-dom';
import './NavBarDirectiva.css';

export default function NavBarDirective() {
  // Usuario logueado (API de sesión)
  const [usuario, setUsuario] = useState({ nombre: '', iniciales: '' });

  useEffect(() => {
    axios.get('/api/v1/sessions')
      .then((respuesta) => setUsuario(respuesta.data.data.user))
      .catch(() => setUsuario({ nombre: '', iniciales: '' }));
  }, []);

  const { pathname } = useLocation();
  return (
    <header className="main-header">
      {/* Marca / Logo */}
      <div className="main-header-brand">
        <NavLink to="/" className="main-header-logo">
          Vida Universitaria
        </NavLink>
      </div>

      {/* Menú Central */}
      <nav className="main-header-nav">
        <NavLink
          to="/directorio" reloadDocument
          className={({ isActive }) =>
            `main-header-link ${isActive ? 'active' : ''}`
          }
        >
          Directorio
        </NavLink>
        <NavLink
          to="/directiva/cartelera"
          className={({ isActive }) =>
            `main-header-link ${isActive || pathname.startsWith('/directiva/actividades') ? 'active' : ''}`
          }
        >
          Cartelera
        </NavLink>
        <NavLink
          to="/directiva/mis-clubes"
          className={({ isActive }) =>
            `main-header-link ${isActive || pathname.startsWith('/directiva/club/') || pathname === '/directiva' ? 'active' : ''}`
          }
        >
          Mis clubes
        </NavLink>
      </nav>

      {/* Acciones del Usuario / Switcher & Perfil */}
      <div className="main-header-user">
        {/* Switcher de Rol */}
        <div className="role-switcher">
          <NavLink
            to="/estudiante" reloadDocument
            className={({ isActive }) =>
              `role-btn ${isActive ? 'active' : ''}`
            }
          >
            Estudiante
          </NavLink>
          <NavLink
            to="/directiva"
            className={({ isActive }) =>
              `role-btn ${isActive ? 'active' : ''}`
            }
          >
            Directiva
          </NavLink>
        </div>

        {/* Avatar / Iniciales del usuario logueado */}
        <a href="/miCuenta" className="user-avatar" title={usuario.nombre}>
          {usuario.iniciales}
        </a>
        <a href="/logout" className="main-header-link">Cerrar sesión</a>
      </div>
    </header>
  );
}
