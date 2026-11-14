// src/pages/directiva/PerfilClubDirectiva.jsx

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, NavLink, useLocation, useParams, useNavigate } from 'react-router-dom';
import './PerfilClubDirectiva.css';

export default function PerfilClubDirectiva() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentId = id || 'robotica';
  const { hash } = useLocation();
  const [activeTab, setActiveTab] = useState('perfil');

  useEffect(() => {
    setActiveTab(['#imagenes', '#ingreso'].includes(hash) ? hash.slice(1) : 'perfil');
  }, [hash]);

  // Datos del club desde la API: perfil, imágenes y configuración de ingreso
  const [formData, setFormData] = useState(null);
  const [imagenesData, setImagenesData] = useState({ portadaText: 'portada 1440×420 · arrastra para encuadrar', galeriaFotos: [] });
  const [ingresoData, setIngresoData] = useState({
    modalidad: 'aprobacion',
    aceptarNoMiembros: true,
    pedirMensaje: true,
    estadoClub: 'activo',
    motivoReceso: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    _cargarClub();
  }, [currentId]);

  // Pasa el club de la API al estado de las tres pestañas
  const _aplicarClub = (club) => {
    setFormData(club);
    setImagenesData((actual) => ({
      ...actual,
      galeriaFotos: club.imagenes.map((imagen) => ({ clave: imagen.id, url: imagen.url, caption: imagen.caption }))
    }));
    setIngresoData((actual) => ({ ...actual, modalidad: club.modalidad, estadoClub: club.estado }));
  };

  const _cargarClub = async () => {
    try {
      const respuesta = await axios.get('/api/v1/clubs/' + currentId);
      _aplicarClub(respuesta.data.data);
      setError('');
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo cargar el club.');
    }
  };

  // Alerta de confirmación
  const [mensajeExito, setMensajeExito] = useState('');

  const mostrarMensajeExito = (texto) => {
    setMensajeExito(texto);
    setError('');
    setTimeout(() => {
      setMensajeExito('');
    }, 3000);
  };

  // Manejadores Pestaña Perfil
  const handleChangePerfil = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGuardarPerfil = async (e) => {
    if (e) e.preventDefault();
    if (errorAnio) {
      setError('Por favor corrige los errores antes de guardar.');
      return;
    }
    try {
      const respuesta = await axios.put('/api/v1/clubs/' + currentId, formData);
      _aplicarClub(respuesta.data.data);
      mostrarMensajeExito(respuesta.data.message);
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo guardar el perfil.');
    }
  };

  const handleDescartarPerfil = () => {
    _cargarClub();
  };

  // Eliminar el club (pide confirmación; borra también sus actividades, membresías y anuncios)
  const handleEliminarClub = async () => {
    const confirmacion = window.confirm(
      `¿Estás seguro de que deseas eliminar el ${formData.nombre}? Esta acción no se puede deshacer.`
    );
    if (!confirmacion) return;

    try {
      await axios.delete('/api/v1/clubs/' + currentId);
      navigate('/directiva/mis-clubes');
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo eliminar el club.');
    }
  };

  // Manejadores Pestaña Imágenes (no hay carga de archivos: se guardan las rutas de las imágenes)
  const handleGuardarImagenes = async () => {
    try {
      const imagenes = imagenesData.galeriaFotos.map((foto) => ({ url: foto.url, caption: foto.caption }));
      const respuesta = await axios.put(`/api/v1/clubs/${currentId}/images`, { imagenes });
      _aplicarClub(respuesta.data.data);
      mostrarMensajeExito(respuesta.data.message);
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudieron guardar las imágenes.');
    }
  };

  const handleRemoveFoto = (clave) => {
    setImagenesData({
      ...imagenesData,
      galeriaFotos: imagenesData.galeriaFotos.filter((foto) => foto.clave !== clave)
    });
  };

  const handleAddFoto = () => {
    if (imagenesData.galeriaFotos.length >= 12) {
      setError('Ha alcanzado el límite máximo de 12 fotos.');
      return;
    }
    const numero = imagenesData.galeriaFotos.length + 1;
    setImagenesData({
      ...imagenesData,
      galeriaFotos: [...imagenesData.galeriaFotos, { clave: Date.now(), url: `/assets/img/clubes/${currentId}-${numero}.jpg`, caption: '' }]
    });
  };

  // Manejadores Pestaña Ingreso (se guardan la modalidad de ingreso y el estado del club)
  const handleGuardarIngreso = async () => {
    try {
      const respuesta = await axios.put(`/api/v1/clubs/${currentId}/admission`, ingresoData);
      _aplicarClub(respuesta.data.data);
      mostrarMensajeExito(respuesta.data.message);
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo guardar la configuración.');
    }
  };

  if (!formData) {
    return <div className="perfil-club-page"><p>{error || 'Cargando…'}</p></div>;
  }

  // Validación del Año de Fundación en tiempo real
  const anioActual = new Date().getFullYear();
  const anioNumerico = parseInt(formData.fundacion, 10);
  const errorAnio = !isNaN(anioNumerico) && anioNumerico > anioActual;

  return (
    <div className="perfil-club-page">
      {error && <p role="alert" style={{ color: '#B4322B', fontWeight: 600 }}>{error}</p>}
      {/* Toast de Confirmación */}
      {mensajeExito && (
        <div 
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: '#10b981',
            color: '#ffffff',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: '700',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 9999
          }}
        >
          {mensajeExito}
        </div>
      )}

      {/* Sub-Navegación del Club con datos dinámicos */}
      <div className="club-subnav">
        <div className="club-subnav-left">
          <div className="club-avatar-mini">{formData.codigo || 'CL'}</div>
          <span className="club-subnav-title">{formData.nombre}</span>

          <nav className="club-tabs">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'perfil' ? 'active' : ''}`}
              onClick={() => setActiveTab('perfil')}
            >
              Perfil
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'imagenes' ? 'active' : ''}`}
              onClick={() => setActiveTab('imagenes')}
            >
              Imágenes
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'ingreso' ? 'active' : ''}`}
              onClick={() => setActiveTab('ingreso')}
            >
              Ingreso
            </button>
            <NavLink
              to={`/directiva/club/${currentId}/solicitudes`}
              className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}
            >
              Solicitudes
            </NavLink>
            <NavLink
              to={`/directiva/club/${currentId}/miembros`}
              className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}
            >
              Miembros
            </NavLink>
            <NavLink to={`/directiva/club/${currentId}/actividades`} className="tab-btn">Actividades</NavLink>
            {/* HU6 - abre el tablón del club */}
            <NavLink to={`/directiva/club/${currentId}/tablon`} className="tab-btn">Tablón</NavLink>
          </nav>
        </div>

        <Link to={`/directiva/clubes/${currentId}`} className="link-public-card">
          Ver ficha pública
        </Link>
      </div>

      {/* 1. PESTAÑA PERFIL */}
      {activeTab === 'perfil' && (
        <form onSubmit={handleGuardarPerfil} className="perfil-grid">
          <div className="form-card">
            <h1 className="form-title">Perfil del club</h1>
            <p className="form-subtitle">Estos datos alimentan la tarjeta del directorio y la ficha pública.</p>

            <h2 className="section-title">Identidad</h2>
            <div className="form-row">
              <div className="form-group">
                <label>NOMBRE DEL CLUB</label>
                <input type="text" name="nombre" value={formData.nombre} onChange={handleChangePerfil} />
              </div>

              <div className="form-group">
                <label>CATEGORÍA</label>
                <select name="categoria" value={formData.categoria} onChange={handleChangePerfil}>
                  {['Cultura', 'Deportes', 'Tecnología', 'Social', 'Académico', 'Arte'].map((categoria) => (
                    <option key={categoria} value={categoria}>{categoria}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>AÑO DE FUNDACIÓN</label>
                <input
                  type="text"
                  name="fundacion"
                  className={errorAnio ? 'error' : ''}
                  value={formData.fundacion}
                  onChange={handleChangePerfil}
                />
                {errorAnio && (
                  <span className="error-text">No puede ser posterior al año actual.</span>
                )}
              </div>
            </div>

            <h2 className="section-title">Descripción y misión</h2>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label>DESCRIPCIÓN BREVE</label>
              <input type="text" name="descripcionBreve" value={formData.descripcionBreve} onChange={handleChangePerfil} />
              <span className="char-counter">{formData.descripcionBreve.length} / 160 caracteres. Aparece en la tarjeta del directorio.</span>
            </div>

            <div className="form-group">
              <label>MISIÓN</label>
              <textarea rows="3" name="mision" value={formData.mision} onChange={handleChangePerfil} />
            </div>

            <h2 className="section-title">Contacto y redes</h2>
            <div className="form-row">
              <div className="form-group">
                <label>CORREO DEL CLUB</label>
                <input type="email" name="correo" value={formData.correo} onChange={handleChangePerfil} />
              </div>

              <div className="form-group">
                <label>INSTAGRAM</label>
                <input type="text" name="instagram" value={formData.instagram} onChange={handleChangePerfil} />
              </div>

              <div className="form-group">
                <label>LUGAR HABITUAL</label>
                <input type="text" name="lugar" value={formData.lugar} onChange={handleChangePerfil} />
              </div>
            </div>

            <div className="form-actions">
              {/* BOTÓN CONECTADO A LA ELIMINACIÓN */}
              <button type="button" className="btn-danger-link" onClick={handleEliminarClub}>
                Eliminar club
              </button>

              <div className="form-actions-right">
                <button type="button" className="btn-secondary" onClick={handleDescartarPerfil}>Descartar</button>
                <button type="button" className="btn-outline-purple" onClick={handleGuardarPerfil}>Guardar borrador</button>
                <button type="submit" className="btn-solid-purple">Guardar cambios</button>
              </div>
            </div>
          </div>

          <div className="sidebar-col">
            <div className="preview-card">
              <h3 className="sidebar-card-title">Vista previa en el directorio</h3>
              <div className="mini-card-banner">
                <div className="mini-card-avatar">{formData.codigo || 'CL'}</div>
              </div>
              <div className="mini-card-body">
                <h4 className="mini-card-title">{formData.nombre}</h4>
                <span className="mini-tag">{formData.categoria}</span>
                <div className="mini-stats">
                  {formData.miembros || 0} miembros · {formData.actividades || 0} actividades vigentes
                </div>
              </div>
            </div>

            {errorAnio && (
              <div className="alert-card">
                <h4 className="alert-title">1 campo por corregir</h4>
                <p className="alert-desc">
                  Año de fundación: no puede ser posterior al año actual. Los errores se muestran en línea junto al campo y también aquí.
                </p>
              </div>
            )}

            <div className="history-card">
              <h3 className="sidebar-card-title">Historial de cambios</h3>
              <ul className="history-list">
                <li>03/09/2026 · Lucía Mendoza actualizó la misión</li>
                <li>28/08/2026 · Joaquín Barrantes cambió la portada</li>
                <li>14/08/2026 · Lucía Mendoza abrió el ingreso con aprobación</li>
              </ul>
            </div>
          </div>
        </form>
      )}

      {/* 2. PESTAÑA IMÁGENES */}
      {activeTab === 'imagenes' && (
        <div className="imagenes-tab-content">
          <h1 className="section-main-title">Imágenes de {formData.nombre}</h1>

          <div className="imagenes-grid">
            <div className="portada-card">
              <h3 className="card-section-title">Portada y logotipo</h3>

              <div className="portada-preview-box">
                <span className="portada-hint-text">{imagenesData.portadaText}</span>
                <button type="button" className="btn-cambiar-portada">Cambiar portada</button>
              </div>

              <div className="logo-upload-row">
                <div className="logo-circle-preview">{formData.codigo || 'LOGO'}</div>
                <div className="logo-info">
                  <h4>Logotipo del club</h4>
                  <p>PNG o JPG cuadrado, mínimo 400×400 px. Se recorta en círculo en todas las vistas.</p>
                  <button type="button" className="btn-outline-purple">Subir logotipo</button>
                </div>
              </div>

              <div className="form-actions" style={{ borderTop: 'none', paddingTop: 0 }}>
                <div></div>
                <div className="form-actions-right">
                  <button type="button" className="btn-secondary">Descartar</button>
                  <button type="button" className="btn-solid-purple" onClick={handleGuardarImagenes}>Guardar imágenes</button>
                </div>
              </div>
            </div>

            <div className="galeria-card">
              <div>
                <div className="galeria-header">
                  <h3 className="card-section-title" style={{ margin: 0 }}>Galería</h3>
                  <span className="galeria-count">{imagenesData.galeriaFotos.length} de 12 imágenes</span>
                </div>

                <div className="galeria-photos-grid">
                  {imagenesData.galeriaFotos.map((foto, idx) => (
                    <div className="galeria-photo-item" key={foto.clave}>
                      <span className="drag-handle">::</span>
                      <span className="photo-label">foto {idx + 1}</span>
                      <button type="button" className="btn-remove-photo" onClick={() => handleRemoveFoto(foto.clave)}>×</button>
                    </div>
                  ))}

                  {imagenesData.galeriaFotos.length < 12 && (
                    <div className="btn-add-photo-box" onClick={handleAddFoto}>
                      + Agregar imagen
                    </div>
                  )}
                </div>
              </div>

              <p className="galeria-footer-hint">
                Arrastra las miniaturas por el asa :: para reordenar. La primera imagen se usa como destacada en la ficha pública. Máximo 12 imágenes de 2 MB cada una.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3. PESTAÑA INGRESO */}
      {activeTab === 'ingreso' && (
        <div className="ingreso-tab-content">
          <h1 className="section-main-title">Configuración de ingreso para {formData.nombre}</h1>

          <div className="ingreso-grid">
            <div className="ingreso-card">
              <h3 className="card-section-title" style={{ marginBottom: '6px' }}>Modalidad de ingreso</h3>
              <p className="ingreso-subtitle">Define qué ocurre cuando un estudiante solicita unirse al club.</p>

              <div
                className={`modalidad-option ${ingresoData.modalidad === 'aprobacion' ? 'selected' : ''}`}
                onClick={() => setIngresoData({ ...ingresoData, modalidad: 'aprobacion' })}
              >
                <div className="radio-circle">
                  {ingresoData.modalidad === 'aprobacion' && <div className="radio-inner" />}
                </div>
                <div className="modalidad-text">
                  <h4>Sujeto a aprobación</h4>
                  <p>La solicitud queda pendiente hasta que la directiva la apruebe o la rechace. Aparece en la bandeja de solicitudes.</p>
                </div>
              </div>

              <div
                className={`modalidad-option ${ingresoData.modalidad === 'abierto' ? 'selected' : ''}`}
                onClick={() => setIngresoData({ ...ingresoData, modalidad: 'abierto' })}
              >
                <div className="radio-circle">
                  {ingresoData.modalidad === 'abierto' && <div className="radio-inner" />}
                </div>
                <div className="modalidad-text">
                  <h4>Ingreso abierto</h4>
                  <p className="muted">El estudiante queda como miembro de inmediato y accede al tablón sin revisión.</p>
                </div>
              </div>

              <div className="toggle-row" style={{ marginTop: '24px' }}>
                <div className="toggle-info">
                  <h4>Aceptar no miembros en actividades</h4>
                  <p>Valor por defecto; cada actividad puede cambiarlo.</p>
                </div>
                <label className="switch-input">
                  <input
                    type="checkbox"
                    checked={ingresoData.aceptarNoMiembros}
                    onChange={(e) => setIngresoData({ ...ingresoData, aceptarNoMiembros: e.target.checked })}
                  />
                  <span className="slider" />
                </label>
              </div>

              <div className="toggle-row">
                <div className="toggle-info">
                  <h4>Pedir mensaje de presentación</h4>
                  <p>Campo opcional para el estudiante al solicitar ingreso.</p>
                </div>
                <label className="switch-input">
                  <input
                    type="checkbox"
                    checked={ingresoData.pedirMensaje}
                    onChange={(e) => setIngresoData({ ...ingresoData, pedirMensaje: e.target.checked })}
                  />
                  <span className="slider" />
                </label>
              </div>
            </div>

            <div className="ingreso-card">
              <h3 className="card-section-title">Estado del club</h3>

              <div className="estado-segmented-control">
                <button
                  type="button"
                  className={`estado-segment-btn ${ingresoData.estadoClub === 'activo' ? 'active' : ''}`}
                  onClick={() => setIngresoData({ ...ingresoData, estadoClub: 'activo' })}
                >
                  Activo
                </button>
                <button
                  type="button"
                  className={`estado-segment-btn ${ingresoData.estadoClub === 'receso' ? 'active' : ''}`}
                  onClick={() => setIngresoData({ ...ingresoData, estadoClub: 'receso' })}
                >
                  En receso
                </button>
                <button
                  type="button"
                  className={`estado-segment-btn ${ingresoData.estadoClub === 'inactivo' ? 'active' : ''}`}
                  onClick={() => setIngresoData({ ...ingresoData, estadoClub: 'inactivo' })}
                >
                  Inactivo
                </button>
              </div>

              <div className="warning-box">
                En receso el club sigue visible en el directorio pero no puede publicar actividades ni recibir solicitudes. Inactivo lo retira del directorio.
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label>MOTIVO (OBLIGATORIO AL PASAR A RECESO O INACTIVO)</label>
                <textarea
                  rows="3"
                  value={ingresoData.motivoReceso}
                  onChange={(e) => setIngresoData({ ...ingresoData, motivoReceso: e.target.value })}
                />
              </div>

              <div className="efecto-info-box">
                <h4>Efecto del cambio</h4>
                <p>Se cancelan las actividades publicadas y se avisa a los inscritos.</p>
                <p>Las solicitudes pendientes quedan en espera hasta la reactivación.</p>
                <p>El tablón permanece visible solo para los miembros actuales.</p>
              </div>

              <div className="form-actions" style={{ borderTop: 'none', marginTop: '24px', paddingTop: 0 }}>
                <div></div>
                <div className="form-actions-right">
                  <button type="button" className="btn-secondary">Descartar</button>
                  <button type="button" className="btn-solid-purple" onClick={handleGuardarIngreso}>Guardar configuración</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}