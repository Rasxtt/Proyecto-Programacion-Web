// src/pages/directive/RegistrarClubDirectiva.jsx

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './PerfilClubDirectiva.css';

export default function RegistrarClubDirectiva() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: '',
    categoria: 'Tecnología',
    fundacion: '2026',
    descripcionBreve: '',
    mision: '',
    correo: '',
    instagram: '',
    lugar: ''
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const [error, setError] = useState('');

  // Registra el club en la base de datos. Quien lo registra queda como presidente.
  const handleCrearClub = async (e) => {
    e.preventDefault();

    if (!form.nombre.trim()) {
      setError('Ingresa el nombre del club.');
      return;
    }

    try {
      await axios.post('/api/v1/clubs', form);
      navigate('/directiva/mis-clubes');
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo registrar el club.');
    }
  };

  return (
    <div className="perfil-club-page">
      <div className="page-breadcrumbs" style={{ padding: '0 0 16px 0' }}>Inicio · Registrar nuevo club</div>

      <form onSubmit={handleCrearClub} className="perfil-grid" style={{ gridTemplateColumns: '1fr' }}>
        <div className="form-card">
          <h1 className="form-title">Registrar nuevo club</h1>
          <p className="form-subtitle">Ingresa la información inicial para crear la ficha pública y habilitar la administración del club.</p>
          {error && <p role="alert" style={{ color: '#B4322B' }}>{error}</p>}

          <h2 className="section-title">Identidad</h2>
          <div className="form-row">
            <div className="form-group">
              <label>NOMBRE DEL CLUB *</label>
              <input
                type="text"
                name="nombre"
                required
                placeholder="Ej: Club de Cine"
                value={form.nombre}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>CATEGORÍA</label>
              <select name="categoria" value={form.categoria} onChange={handleChange}>
                <option value="Tecnología">Tecnología</option>
                <option value="Arte">Arte</option>
                <option value="Deportes">Deportes</option>
                <option value="Cultura">Cultura</option>
                <option value="Académico">Académico</option>
                <option value="Social">Social</option>
              </select>
            </div>

            <div className="form-group">
              <label>AÑO DE FUNDACIÓN</label>
              <input
                type="text"
                name="fundacion"
                value={form.fundacion}
                onChange={handleChange}
              />
            </div>
          </div>

          <h2 className="section-title">Descripción y misión</h2>
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label>DESCRIPCIÓN BREVE</label>
            <input
              type="text"
              name="descripcionBreve"
              placeholder="Descripción para las tarjetas del directorio"
              value={form.descripcionBreve}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>MISIÓN</label>
            <textarea
              rows="3"
              name="mision"
              placeholder="Propósito u objetivos principales de la agrupación"
              value={form.mision}
              onChange={handleChange}
            />
          </div>

          <h2 className="section-title">Contacto y ubicación</h2>
          <div className="form-row">
            <div className="form-group">
              <label>CORREO DEL CLUB</label>
              <input
                type="email"
                name="correo"
                placeholder="club@aloe.ulima.edu.pe"
                value={form.correo}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>INSTAGRAM</label>
              <input
                type="text"
                name="instagram"
                placeholder="@club.ulima"
                value={form.instagram}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>LUGAR HABITUAL</label>
              <input
                type="text"
                name="lugar"
                placeholder="Ej: Aula Magna / Laboratorio"
                value={form.lugar}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions" style={{ justifyContent: 'flex-end', marginTop: '24px' }}>
            <div className="form-actions-right">
              <button type="button" className="btn-secondary" onClick={() => navigate('/directiva/mis-clubes')}>
                Cancelar
              </button>
              <button type="submit" className="btn-solid-purple">
                Crear y guardar club
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}