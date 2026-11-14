// src/partials/Footer.jsx

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Footer.css';

export default function Footerproyecto() {
  const { pathname } = useLocation();
  const rutaCartelera = pathname.startsWith('/directiva') ? '/directiva/cartelera' : pathname.startsWith('/visitante') ? '/visitante/cartelera' : '/cartelera';
  const rutaDirectorio = pathname.startsWith('/visitante') ? '/visitante/directorio' : '/directorio';
  // La directiva tiene su propio formulario. Para los demás, /registrar-club no existe y
  // se recarga la página para que el servidor muestre el error 404.
  const esDirectiva = pathname.startsWith('/directiva');
  const rutaRegistrarClub = esDirectiva ? '/directiva/registrar-club' : '/registrar-club';
  return (
    <footer 
      className="footer-container"
      style={{
        width: '100%',
        backgroundColor: '#1a1625',
        color: '#a0aec0',
        padding: '40px 48px',
        boxSizing: 'border-box',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        marginTop: 'auto'
      }}
    >
      <div 
        className="footer-content"
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '32px'
        }}
      >
        {/* Columna 1: Info Principal */}
        <div className="footer-col footer-col-brand" style={{ maxWidth: '260px' }}>
          <h3 className="footer-logo" style={{ color: '#ffffff', fontSize: '18px', fontWeight: 700, margin: '0 0 12px 0' }}>
            Vida Universitaria
          </h3>
          <p className="footer-text" style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 4px 0', lineHeight: 1.4 }}>
            Universidad de Lima · Bienestar Estudiantil
          </p>
          <p className="footer-text" style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 4px 0', lineHeight: 1.4 }}>
            clubes@ulima.edu.pe · anexo 30412
          </p>
        </div>

        {/* Columna 2: Explorar */}
        <div className="footer-col">
          <h4 className="footer-col-title" style={{ color: '#64748b', fontSize: '11px', fontWeight: 700, letterSpacing: '0.8px', margin: '0 0 14px 0', textTransform: 'uppercase' }}>
            EXPLORAR
          </h4>
          <ul className="footer-links" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li style={{ listStyle: 'none' }}><Link to={rutaDirectorio} style={{ color: '#cbd5e1', fontSize: '12px', textDecoration: 'none' }}>Directorio de clubes</Link></li>
            <li style={{ listStyle: 'none' }}><Link to={rutaCartelera} style={{ color: '#cbd5e1', fontSize: '12px', textDecoration: 'none' }}>Cartelera de actividades</Link></li>
          </ul>
        </div>

        {/* Columna 3: Clubes */}
        <div className="footer-col">
          <h4 className="footer-col-title" style={{ color: '#64748b', fontSize: '11px', fontWeight: 700, letterSpacing: '0.8px', margin: '0 0 14px 0', textTransform: 'uppercase' }}>
            CLUBES
          </h4>
          <ul className="footer-links" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li style={{ listStyle: 'none' }}><Link to={rutaRegistrarClub} reloadDocument={!esDirectiva} style={{ color: '#cbd5e1', fontSize: '12px', textDecoration: 'none' }}>Registrar un club</Link></li>
            <li style={{ listStyle: 'none' }}><Link to="/reglamento" style={{ color: '#cbd5e1', fontSize: '12px', textDecoration: 'none' }}>Reglamento de agrupaciones</Link></li>
          </ul>
        </div>

        {/* Columna 4: Ayuda */}
        <div className="footer-col">
          <h4 className="footer-col-title" style={{ color: '#64748b', fontSize: '11px', fontWeight: 700, letterSpacing: '0.8px', margin: '0 0 14px 0', textTransform: 'uppercase' }}>
            AYUDA
          </h4>
          <ul className="footer-links" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li style={{ listStyle: 'none' }}><Link to="/faqs" style={{ color: '#cbd5e1', fontSize: '12px', textDecoration: 'none' }}>Preguntas frecuentes</Link></li>
            <li style={{ listStyle: 'none' }}><Link to="/soporte" style={{ color: '#cbd5e1', fontSize: '12px', textDecoration: 'none' }}>Soporte</Link></li>
          </ul>
        </div>

        {/* Columna 5: Copyright y Legales */}
        <div className="footer-col footer-col-legal" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginLeft: 'auto' }}>
          <p className="footer-copy" style={{ fontSize: '11px', color: '#64748b', margin: '0 0 6px 0' }}>
            © 2026 Universidad de Lima
          </p>
          <div className="footer-legal-links" style={{ display: 'flex', gap: '6px', alignItems: 'center', fontSize: '11px' }}>
            <Link to="/terminos" style={{ color: '#64748b', textDecoration: 'none' }}>Términos</Link>
            <span style={{ color: '#64748b' }}>·</span>
            <Link to="/privacidad" style={{ color: '#64748b', textDecoration: 'none' }}>Privacidad</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
