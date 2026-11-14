import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { useActividades } from '../actividades/ActividadesContext';
import { fechaActividad } from '../actividades/datosActividades';
import { ActividadNoEncontrada, BarraClubActividades } from '../actividades/ComponentesActividades';
import './InscritosActividadDirectiva.css';

function normalizar(texto = '') {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}

export default function InscritosActividadDirectiva() {
  const { id, actividadId } = useParams();
  const { actividades, clubes } = useActividades();
  const [busqueda, setBusqueda] = useState('');
  const [aviso, setAviso] = useState('');

  const club = clubes[id];
  const actividad = actividades.find((item) => item.id === actividadId && item.clubId === id);

  // Inscritos y lista de espera reales, desde la base de datos
  const [inscritos, setInscritos] = useState({ confirmados: [], espera: [] });

  useEffect(() => {
    _cargarInscritos();
  }, [actividadId]);

  const _cargarInscritos = async () => {
    try {
      const respuesta = await axios.get(`/api/v1/activities/${actividadId}/registrations`);
      setInscritos(respuesta.data.data);
    } catch (error) {
      setAviso(error.response?.data?.message || 'No se pudieron cargar los inscritos.');
    }
  };

  const totalConfirmados = inscritos.confirmados.length;
  const totalEspera = inscritos.espera.length;
  const confirmados = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    return inscritos.confirmados.filter((persona) =>
      !texto || normalizar(`${persona.nombre} ${persona.carrera}`).includes(texto)
    );
  }, [busqueda, inscritos]);
  const listaEspera = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    return inscritos.espera.filter((persona) =>
      !texto || normalizar(`${persona.nombre} ${persona.carrera}`).includes(texto)
    );
  }, [busqueda, inscritos]);

  if (!club || !actividad) {
    return <ActividadNoEncontrada ruta={id ? `/directiva/club/${id}/actividades` : '/directiva/mis-clubes'} />;
  }

  function exportarLista() {
    const filas = [
      ['Tipo', 'Posición', 'Estudiante', 'Carrera', 'Fecha de inscripción', 'Estado'],
      ...inscritos.confirmados.map((persona) => [
        'Confirmado', '', persona.nombre, persona.carrera, persona.fecha, 'Confirmada'
      ]),
      ...inscritos.espera.map((persona) => [
        'Lista de espera', persona.posicion, persona.nombre, persona.carrera, persona.fecha, 'En espera'
      ])
    ];
    const csv = filas
      .map((fila) => fila.map((valor) => `"${String(valor).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const archivo = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `inscritos-${actividad.id}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="inscritos-page act-page">
      <BarraClubActividades idClub={id} />
      <section className="inscritos-body">
        <div className="inscritos-breadcrumb">Actividades · {actividad.titulo} · Inscritos</div>

        <div className="inscritos-heading">
          <div className="inscritos-heading-copy">
            <h1>Inscritos</h1>
            <p className="inscritos-meta">{fechaActividad(actividad.fecha)} · {actividad.hora || 'Hora por definir'} · {actividad.lugar || 'Lugar por definir'} · cupo {actividad.cupo}</p>
          </div>
          <div className="inscritos-tools">
            <label className="inscritos-search">
              <span className="sr-only">Busca un inscrito</span>
              <span className="inscritos-search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
                  <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </span>
              <input
                type="search"
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
                placeholder="Busca un inscrito"
              />
            </label>
            <button className="inscritos-btn inscritos-btn-outline" type="button" onClick={exportarLista}>Exportar lista</button>
            <Link
              className="inscritos-btn inscritos-btn-primary"
              to={`/directiva/club/${id}/actividades/${actividadId}/asistencia`}
            >Registrar asistencia</Link>
          </div>
        </div>

        {aviso && <div className="inscritos-notice" role="status">{aviso}<button type="button" aria-label="Cerrar aviso" onClick={() => setAviso('')}>×</button></div>}

        <div className="inscritos-summary" aria-label="Resumen de inscripciones">
          <div className="inscritos-summary-chip is-confirmed"><strong>{totalConfirmados} confirmados</strong></div>
          <div className="inscritos-summary-chip is-waiting"><strong>{totalEspera} en lista de espera</strong></div>
          <div className="inscritos-summary-chip is-cancelled"><strong>{actividad.id === 'torneo-voleibol' ? 2 : 0} cancelaciones</strong></div>
        </div>

        <div className="inscritos-columns">
          <section className="inscritos-section" aria-labelledby="inscritos-confirmados-title">
            <h2 id="inscritos-confirmados-title" className="inscritos-section-title">Confirmados</h2>
            <div className="inscritos-table-wrap">
              <table className="inscritos-table inscritos-confirmed-table">
                <thead><tr><th scope="col">Inscrito</th><th scope="col">Carrera</th><th scope="col">Inscripción</th><th scope="col">Estado</th></tr></thead>
                <tbody>
                  {confirmados.length ? confirmados.map((persona) => (
                    <tr key={persona.id}>
                      <td className="inscritos-person-name">{persona.nombre}</td>
                      <td>{persona.carrera}</td>
                      <td>{persona.fecha}</td>
                      <td><span className="inscritos-status">Confirmada</span></td>
                    </tr>
                  )) : <tr><td className="inscritos-empty-cell" colSpan="4">{busqueda ? 'No hay inscritos que coincidan con la búsqueda.' : 'Aún no hay personas confirmadas.'}</td></tr>}
                </tbody>
              </table>
              <div className="inscritos-table-footer">
                {busqueda.trim()
                  ? `Mostrando ${confirmados.length} ${confirmados.length === 1 ? 'resultado' : 'resultados'} de ${totalConfirmados} confirmados`
                  : `Mostrando ${confirmados.length} de ${totalConfirmados} confirmados`}
              </div>
            </div>
          </section>

          <section className="inscritos-section inscritos-waitlist" aria-labelledby="inscritos-espera-title">
            <h2 id="inscritos-espera-title" className="inscritos-section-title">Lista de espera · por posición</h2>
            <div className="inscritos-table-wrap inscritos-waitlist-wrap">
              <table className="inscritos-table inscritos-waitlist-table">
                <thead><tr><th scope="col">Pos.</th><th scope="col">Estudiante</th><th scope="col">Carrera</th><th scope="col">Ingreso a lista</th></tr></thead>
                <tbody>
                  {listaEspera.length ? listaEspera.map((persona) => (
                    <tr key={persona.id}>
                      <td className="inscritos-position">{persona.posicion}</td>
                      <td className="inscritos-person-name">{persona.nombre}</td>
                      <td>{persona.carrera}</td>
                      <td>{persona.fecha}</td>
                    </tr>
                  )) : <tr><td className="inscritos-empty-cell" colSpan="4">{busqueda ? 'No hay personas en espera que coincidan con la búsqueda.' : 'No hay personas en lista de espera.'}</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="inscritos-waitlist-note">
              Ante cada cancelación, la primera persona de la lista pasa a confirmada, recibe el aviso y el resto avanza una posición.
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
