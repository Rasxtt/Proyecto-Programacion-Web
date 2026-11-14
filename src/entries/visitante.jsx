// src/entries/visitante.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom';

import NavBarVisitante from '../partials/NavBarVisitante';
import Footerproyecto from '../partials/Footer';
import FichaPublicaClub from '../pages/visitante/FichaPublicaClub';
import CarteleraActividades from '../pages/estudiante/CarteleraActividades';
import DirectorioEstudiante from '../pages/estudiante/DirectorioEstudiante';
import DetalleActividad from '../pages/estudiante/DetalleActividad';
import { ActividadesProvider } from '../pages/actividades/ActividadesContext';
import './visitante.css';

function VisitanteLayout() {
  return (
    <div className="visitante-layout">
      <NavBarVisitante />
      <main className="visitante-content">
        <Outlet />
      </main>
      <Footerproyecto />
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Montamos todas las rutas bajo el prefijo /visitante */}
      <Route path="/visitante" element={<VisitanteLayout />}>
        {/* El visitante ve el directorio en modo lectura (sin solicitar ingreso) */}
        <Route index element={<DirectorioEstudiante base="/visitante" soloLectura />} />
        <Route path="directorio" element={<DirectorioEstudiante base="/visitante" soloLectura />} />
        <Route path="clubes/:id" element={<FichaPublicaClub visitante />} />
        <Route path="cartelera" element={<CarteleraActividades base="/visitante" />} />
        <Route path="actividades/:actividadId" element={<DetalleActividad base="/visitante" visitante />} />
      </Route>

      {/* Redirección por defecto hacia /visitante si la ruta no coincide */}
      <Route path="*" element={<Navigate to="/visitante" replace />} />
    </Routes>
  );
}

const container = document.getElementById('root');
if (container) {
  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <BrowserRouter>
        <ActividadesProvider><App /></ActividadesProvider>
      </BrowserRouter>
    </React.StrictMode>
  );
}
