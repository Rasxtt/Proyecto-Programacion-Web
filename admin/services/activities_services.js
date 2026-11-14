// admin/services/activities_services.js
// Reglas de la HU-4: actividades, su ciclo de vida y la cartelera.
import activityRepository, {
  ESTADO_BORRADOR, ESTADO_PUBLICADA, ESTADO_CERRADA, ESTADO_CANCELADA
} from '../repositories/activities_repositories.js';
import clubRepository from '../repositories/clubs_repositories.js';
import catalogRepository from '../repositories/catalogs_repositories.js';
import { verificarDirectiva } from './clubs_services.js';
import { ErrorApi } from '../../configs/helpers.js';

// Transiciones permitidas del ciclo de vida
const TRANSICIONES = {
  Borrador: ['Borrador', 'Publicada'],
  Publicada: ['Publicada', 'Cerrada', 'Cancelada'],
  Cerrada: [],
  Cancelada: []
};

function hoyISO() {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
}

/**
 * Da a la actividad la forma que usan las pantallas (la misma de datosActividades.js)
 */
export function formatearActividad(actividad, conteo = { inscritos: 0, espera: 0 }) {
  return {
    id: String(actividad.id),
    clubId: actividad.club.slug,
    clubNombre: actividad.club.name,
    titulo: actividad.title,
    descripcion: actividad.description || '',
    fecha: actividad.activity_date || '',
    hora: actividad.start_time ? actividad.start_time.slice(0, 5) : '',
    horaFin: actividad.end_time ? actividad.end_time.slice(0, 5) : '',
    lugar: actividad.location || '',
    detalleLugar: '',
    tipo: actividad.type.name,
    cupo: actividad.capacity || 0,
    inscritos: conteo.inscritos,
    espera: conteo.espera,
    estado: actividad.status.name,
    admiteNoMiembros: actividad.open_to_non_members,
    imagen: actividad.image_url || '',
    motivoCancelacion: actividad.cancellation_reason || '',
    fechaCancelacion: actividad.cancelled_at || '',
    origenId: actividad.source_activity_id ? String(actividad.source_activity_id) : ''
  };
}

/**
 * Cartelera y actividades de los clubes (los borradores solo los ve su directiva)
 */
export const fetchAll = async (userId = null) => {
  const clubesDirectiva = userId ? await activityRepository.findBoardClubIds(userId) : [];
  const actividades = await activityRepository.findVisible(clubesDirectiva);
  const conteos = await activityRepository.countRegistrations();
  return actividades.map((actividad) => formatearActividad(actividad, conteos[actividad.id]));
};

export const fetchById = async (id, userId = null) => {
  const actividad = await activityRepository.findById(id);
  if (!actividad) return null;
  if (actividad.activity_status_id === ESTADO_BORRADOR) {
    const clubesDirectiva = userId ? await activityRepository.findBoardClubIds(userId) : [];
    if (!clubesDirectiva.includes(actividad.club_id)) return null;
  }
  const conteos = await activityRepository.countRegistrations();
  return formatearActividad(actividad, conteos[actividad.id]);
};

/**
 * Valida los datos. Un borrador solo exige título; para publicar se exige todo.
 */
async function validar(datos, publicar, inscritos = 0) {
  const errores = {};
  const titulo = (datos.titulo || '').trim();
  const cupo = Number(datos.cupo);

  if (!titulo) errores.titulo = 'El título es obligatorio.';
  if (titulo.length > 120) errores.titulo = 'El título admite hasta 120 caracteres.';
  if (publicar) {
    if (!(datos.descripcion || '').trim()) errores.descripcion = 'La descripción es obligatoria.';
    if (!datos.fecha) errores.fecha = 'Selecciona una fecha.';
    else if (datos.fecha < hoyISO()) errores.fecha = 'La fecha no puede ser anterior a hoy.';
    if (!datos.hora) errores.hora = 'Indica la hora de inicio.';
    if (!datos.horaFin || datos.horaFin <= datos.hora) errores.horaFin = 'La hora de fin debe ser posterior al inicio.';
    if (!(datos.lugar || '').trim()) errores.lugar = 'El lugar es obligatorio.';
  }
  if (datos.cupo !== '' && datos.cupo !== undefined) {
    if (!Number.isInteger(cupo) || cupo < 1) errores.cupo = 'El cupo debe ser al menos 1 y un número entero.';
    else if (cupo < inscritos) errores.cupo = 'El cupo no puede ser menor que la cantidad de inscritos.';
  }
  const tipo = await catalogRepository.findActivityTypeByName(datos.tipo);
  if (!tipo) errores.tipo = 'Selecciona un tipo de actividad.';

  if (Object.keys(errores).length > 0) {
    throw new ErrorApi(400, Object.values(errores)[0]);
  }
  return {
    title: titulo,
    description: (datos.descripcion || '').trim() || null,
    activity_date: datos.fecha || null,
    start_time: datos.hora || null,
    end_time: datos.horaFin || null,
    location: (datos.lugar || '').trim() || null,
    capacity: datos.cupo ? cupo : null,
    open_to_non_members: datos.admiteNoMiembros !== false,
    // No hay carga de archivos: solo se guarda la imagen si es una ruta corta, no una imagen en base64
    image_url: datos.imagen && datos.imagen.length <= 255 ? datos.imagen : null,
    activity_type_id: tipo.id
  };
}

export const create = async (userId, datos) => {
  const club = await clubRepository.findBySlugSimple(datos.clubId);
  await verificarDirectiva(userId, club);
  const publicar = datos.estado === 'Publicada';
  const campos = await validar(datos, publicar);
  const creada = await activityRepository.create({
    ...campos,
    club_id: club.id,
    created_by: userId,
    activity_status_id: publicar ? ESTADO_PUBLICADA : ESTADO_BORRADOR,
    published_at: publicar ? new Date() : null
  });
  return await fetchById(creada.id, userId);
};

/**
 * Editar, publicar, cerrar o cancelar una actividad
 */
export const update = async (userId, id, datos) => {
  const actividad = await activityRepository.findById(id);
  if (!actividad) throw new ErrorApi(404, 'Actividad no encontrada');
  await verificarDirectiva(userId, { id: actividad.club_id });

  const estadoActual = actividad.status.name;
  const estadoNuevo = datos.estado || estadoActual;
  if (!TRANSICIONES[estadoActual].includes(estadoNuevo)) {
    throw new ErrorApi(400, `Una actividad ${estadoActual.toLowerCase()} no puede pasar a ${estadoNuevo.toLowerCase()}.`);
  }

  if (estadoNuevo === 'Cancelada') {
    const motivo = (datos.motivoCancelacion || '').trim();
    if (!motivo) throw new ErrorApi(400, 'El motivo de cancelación es obligatorio.');
    await activityRepository.update(actividad, {
      activity_status_id: ESTADO_CANCELADA, cancellation_reason: motivo.substring(0, 300), cancelled_at: new Date()
    });
    return await fetchById(id, userId);
  }

  if (estadoNuevo === 'Cerrada') {
    await activityRepository.update(actividad, { activity_status_id: ESTADO_CERRADA });
    return await fetchById(id, userId);
  }

  const conteos = await activityRepository.countRegistrations();
  const inscritos = conteos[actividad.id] ? conteos[actividad.id].inscritos : 0;
  const campos = await validar(datos, estadoNuevo === 'Publicada', inscritos);
  const estadoId = estadoNuevo === 'Publicada' ? ESTADO_PUBLICADA : ESTADO_BORRADOR;
  await activityRepository.update(actividad, {
    ...campos,
    activity_status_id: estadoId,
    published_at: estadoId === ESTADO_PUBLICADA && !actividad.published_at ? new Date() : actividad.published_at
  });
  return await fetchById(id, userId);
};

/**
 * Eliminar: solo borradores o actividades sin inscritos (las demás se cancelan)
 */
export const remove = async (userId, id) => {
  const actividad = await activityRepository.findById(id);
  if (!actividad) throw new ErrorApi(404, 'Actividad no encontrada');
  await verificarDirectiva(userId, { id: actividad.club_id });
  const conteos = await activityRepository.countRegistrations();
  const conteo = conteos[actividad.id] || { inscritos: 0, espera: 0 };
  if (actividad.activity_status_id !== ESTADO_BORRADOR && conteo.inscritos + conteo.espera > 0) {
    throw new ErrorApi(400, 'La actividad tiene inscritos: en lugar de eliminarla, cancélala.');
  }
  return await activityRepository.delete(actividad);
};

/**
 * Duplicar una actividad como nuevo borrador
 */
export const duplicate = async (userId, id) => {
  const actividad = await activityRepository.findById(id);
  if (!actividad) throw new ErrorApi(404, 'Actividad no encontrada');
  await verificarDirectiva(userId, { id: actividad.club_id });
  const copia = await activityRepository.create({
    title: `${actividad.title} (copia)`.substring(0, 120),
    description: actividad.description,
    activity_date: null,
    start_time: actividad.start_time,
    end_time: actividad.end_time,
    location: actividad.location,
    capacity: actividad.capacity,
    open_to_non_members: actividad.open_to_non_members,
    image_url: actividad.image_url,
    club_id: actividad.club_id,
    activity_type_id: actividad.activity_type_id,
    activity_status_id: ESTADO_BORRADOR,
    created_by: userId,
    source_activity_id: actividad.id
  });
  return await fetchById(copia.id, userId);
};
