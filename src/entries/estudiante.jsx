// src/entries/estudiante.jsx

import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import NavBarEstudiante from '../partials/NavBarEstudiante';
import Footer from '../partials/Footer';
import CarteleraActividades from '../pages/estudiante/CarteleraActividades';
import DetalleActividad from '../pages/estudiante/DetalleActividad';
import { ActividadesProvider } from '../pages/actividades/ActividadesContext';
// h5 - desarrollo de las rutas de inscripción y del listado del estudiante.
import InscripcionActividadEstudiante from '../pages/estudiante/InscripcionActividadEstudiante';
import MisInscripcionesEstudiante from '../pages/estudiante/MisInscripcionesEstudiante';
import '../partials/NavBarEstudiante.css';

import DirectorioEstudiante
  from '../pages/estudiante/DirectorioEstudiante';
import MisClubesEstudiante
  from '../pages/estudiante/MisClubesEstudiante';
import FichaPublicaClub from '../pages/visitante/FichaPublicaClub';
// HU6 - tablón del club
import { TablonProvider } from '../pages/tablon/TablonContext';
import TablonClub from '../pages/tablon/TablonClub';
import DetalleAnuncio from '../pages/tablon/DetalleAnuncio';

function Estudiante() {
  return (
    <BrowserRouter>
      <ActividadesProvider>
      <TablonProvider>
      <NavBarEstudiante />

    <main>
    <Routes>
    {/* // h5 - desarrollo de los accesos a las vistas 5.1 y 5.2 desde la navegación existente. */}
    {/* // h5 - desarrollo de la redirección del antiguo catálogo de ejemplos a la cartelera. */}
    <Route path="/inscripciones" element={<Navigate to="/cartelera" replace />} />
    <Route path="/actividades/:actividadId/inscripcion" element={<InscripcionActividadEstudiante />} />
    <Route path="/mis-inscripciones" element={<MisInscripcionesEstudiante />} />
    <Route path="/cartelera" element={<CarteleraActividades />} />
    <Route path="/actividades/:actividadId" element={<DetalleActividad />} />
    {/* Ficha del club desde "Ver ficha" del directorio y de Mis clubes */}
    <Route path="/clubes/:id" element={<div style={{ maxWidth: 1400, margin: '0 auto', padding: '32px 48px', boxSizing: 'border-box' }}><FichaPublicaClub /></div>} />
    {/* HU6 - tablón del club (6.1) y anuncio con comentarios (6.2) */}
    <Route path="/clubes/:id/tablon" element={<TablonClub />} />
    <Route path="/clubes/:id/tablon/:anuncioId" element={<DetalleAnuncio />} />
    <Route
      path="/mis-clubes"
      element={<MisClubesEstudiante />}
    />

    <Route
      path="*"
      element={<DirectorioEstudiante />}
    />
    </Routes>
    </main>

      <Footer />
      </TablonProvider>
      </ActividadesProvider>
    </BrowserRouter>
  );
}

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(<Estudiante />);
}
