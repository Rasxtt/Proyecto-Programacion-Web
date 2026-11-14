// src/entries/directiva.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom';

// Importaciones adaptadas a tu árbol de carpetas
import NavBarDirective from '../partials/NavBarDirectiva';
import Footerproyecto from '../partials/Footer';
import Misclubesdirectiva from '../pages/directive/Misclubesdirectiva';
import PerfilClubDirectiva from '../pages/directive/PerfilClubDirectiva';
import SolicitudesIngresoDirectiva from '../pages/directive/SolicitudesIngresoDirectiva';
import MiembrosClubDirectiva from '../pages/directive/MiembrosClubDirectiva';
import ActividadesClubDirectiva from '../pages/directive/ActividadesClubDirectiva';
import InscritosActividadDirectiva from '../pages/directive/InscritosActividadDirectiva';
import AsistenciaActividadDirectiva from '../pages/directive/AsistenciaActividadDirectiva';
import FormularioActividadDirectiva from '../pages/directive/FormularioActividadDirectiva';
import CarteleraActividades from '../pages/estudiante/CarteleraActividades';
import DetalleActividad from '../pages/estudiante/DetalleActividad';

// Componentes integrados
import FichaPublicaClub from '../pages/visitante/FichaPublicaClub';
import RegistrarClubDirectiva from '../pages/directive/RegistrarClubDirectiva'; // Formulario para nuevos clubes

import { ActividadesProvider } from '../pages/actividades/ActividadesContext';
// HU6 - tablón del club
import { TablonProvider } from '../pages/tablon/TablonContext';
import TablonClub from '../pages/tablon/TablonClub';
import DetalleAnuncio from '../pages/tablon/DetalleAnuncio';
import './directiva.css';

function DirectiveLayout() {
  return (
    <div className="directive-layout">
      <NavBarDirective />
      <main className="directive-content">
        <Outlet />
      </main>
      <Footerproyecto />
    </div>
  );
}

function Directorio() {
  return <h2>Directorio de Clubes</h2>;
}

function App() {
  return (
    <Routes>
      {/* 1. Atrapa la URL "/directiva" */}
      <Route path="/directiva" element={<DirectiveLayout />}>
        <Route index element={<Misclubesdirectiva />} />
        <Route path="mis-clubes" element={<Misclubesdirectiva />} />
        
        {/* Vista de administración del club */}
        <Route path="club/:id" element={<PerfilClubDirectiva />} /> 

        {/* Ficha pública vista desde el portal de la Directiva */}
        <Route path="clubes/:id" element={<FichaPublicaClub />} />

        {/* Formulario dinámico para registrar nuevo club */}
        <Route path="registrar-club" element={<RegistrarClubDirectiva />} />

        <Route path="directorio" element={<Directorio />} />
        <Route path="cartelera" element={<CarteleraActividades base="/directiva" />} />
        <Route path="actividades/:actividadId" element={<DetalleActividad base="/directiva" />} />
        <Route path="club/:id/actividades" element={<ActividadesClubDirectiva />} />
        <Route path="club/:id/actividades/nueva" element={<FormularioActividadDirectiva />} />
        <Route path="club/:id/actividades/:actividadId/editar" element={<FormularioActividadDirectiva />} />
        <Route path="club/:id/actividades/:actividadId/inscritos" element={<InscritosActividadDirectiva />} />
        <Route path="club/:id/actividades/:actividadId/asistencia" element={<AsistenciaActividadDirectiva />} />
        <Route path="club/:id/solicitudes" element={<SolicitudesIngresoDirectiva />}/>
        <Route path="club/:id/miembros" element={<MiembrosClubDirectiva />}/>
        {/* HU6 - la directiva ve el mismo tablón con "Nuevo anuncio", editar y eliminar */}
        <Route path="club/:id/tablon" element={<TablonClub modo="directiva" />} />
        <Route path="club/:id/tablon/:anuncioId" element={<DetalleAnuncio modo="directiva" />} />
      </Route>

      {/* 2. Redirige cualquier ruta desconocida a "/directiva" */}
      <Route path="/" element={<Navigate to="/directiva" replace />} />
      <Route path="*" element={<Navigate to="/directiva" replace />} />
    </Routes>
  );
}

const container = document.getElementById('root');
if (container) {
  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <BrowserRouter>
        <ActividadesProvider>
          <TablonProvider>
            <App />
          </TablonProvider>
        </ActividadesProvider>
      </BrowserRouter>
    </React.StrictMode>
  );
}