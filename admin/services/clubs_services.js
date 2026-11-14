// admin/services/clubs_services.js
// Reglas de la HU-2 (perfil del club) y del directorio de la HU-3.
import clubRepository from '../repositories/clubs_repositories.js';
import membershipRepository from '../repositories/memberships_repositories.js';
import catalogRepository from '../repositories/catalogs_repositories.js';
import { ErrorApi } from '../../configs/helpers.js';

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const ESTADOS = { 'Activo': 'activo', 'En receso': 'receso', 'Inactivo': 'inactivo' };
const ESTADOS_ID = { activo: 1, receso: 2, inactivo: 3 };
const INGRESO_ID = { abierto: 1, aprobacion: 2 };

// "Tecnología" -> "tecnologia" (las clases CSS de color usan este formato)
export function claveTexto(texto = '') {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// "Club de Robótica" -> "RO", "Tuna Universitaria" -> "TU"
export function inicialesClub(nombre) {
  const palabras = nombre.split(' ').filter((palabra) => !['club', 'de', 'del', 'la', 'el', 'y', 'grupo'].includes(palabra.toLowerCase()));
  if (palabras.length >= 2) return (palabras[0][0] + palabras[1][0]).toUpperCase();
  return (palabras[0] || nombre).substring(0, 2).toUpperCase();
}

// "Club de Robótica" -> "club-de-robotica"
function crearSlug(nombre) {
  return claveTexto(nombre).trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').substring(0, 40);
}

function instagramDeClub(club) {
  const enlace = club.social_links.find((link) => link.social_network.name === 'Instagram');
  return enlace ? '@' + enlace.url.split('/').pop() : '';
}

function urlInstagram(texto = '') {
  const usuario = texto.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '');
  return usuario ? `https://instagram.com/${usuario}` : '';
}

/**
 * Da al club la forma que usan las pantallas (tarjeta del directorio, ficha y perfil)
 */
function formatearClub(club, conteos = {}) {
  return {
    id: club.slug,
    clubId: club.id,
    slug: club.slug,
    nombre: club.name,
    iniciales: inicialesClub(club.name),
    codigo: inicialesClub(club.name),
    categoria: club.category.name,
    categoriaId: club.category_id,
    color: claveTexto(club.category.name),
    descripcion: club.description,
    descripcionBreve: club.description,
    mision: club.mission || '',
    desde: club.foundation_year,
    fundacion: club.foundation_year ? String(club.foundation_year) : '',
    correo: club.contact_email || '',
    telefono: club.contact_phone || '',
    instagram: instagramDeClub(club),
    lugar: club.meeting_place || '',
    estado: ESTADOS[club.status.name],
    estadoNombre: club.status.name,
    modalidad: club.admission_type_id === INGRESO_ID.abierto ? 'abierto' : 'aprobacion',
    ingresoAbierto: club.admission_type_id === INGRESO_ID.abierto,
    miembros: conteos.miembros || 0,
    actividades: conteos.actividades || 0,
    actividadesVigentes: conteos.actividades || 0,
    solicitudes: conteos.solicitudes || 0
  };
}

/**
 * Lanza 403 si el usuario no es de la directiva del club
 */
export async function verificarDirectiva(userId, club) {
  if (!club) throw new ErrorApi(404, 'Club no encontrado');
  const esDirectiva = await membershipRepository.isBoardMember(userId, club.id);
  if (!esDirectiva) throw new ErrorApi(403, 'Solo la directiva del club puede hacer esta operación.');
}

/**
 * Directorio de clubes
 */
export const fetchDirectory = async () => {
  const clubes = await clubRepository.findAll();
  const miembros = await membershipRepository.countActiveByClub();
  const actividades = await clubRepository.countPublishedActivities();
  return clubes.map((club) => formatearClub(club, {
    miembros: miembros[club.id],
    actividades: actividades[club.id]
  }));
};

/**
 * Ficha / perfil de un club
 */
export const fetchBySlug = async (slug) => {
  const club = await clubRepository.findBySlug(slug);
  if (!club) return null;

  const miembros = await membershipRepository.countActiveByClub();
  const resultado = formatearClub(club, { miembros: miembros[club.id], actividades: club.activities.length });
  resultado.imagenes = club.images.map((imagen) => ({ id: imagen.id, url: imagen.url, caption: imagen.caption }));
  resultado.actividadesLista = club.activities.map((actividad) => {
    const [, mes, dia] = actividad.activity_date.split('-');
    return { id: actividad.id, mes: MESES[Number(mes) - 1], dia, titulo: actividad.title, lugar: actividad.location };
  });
  return resultado;
};

/**
 * Clubes que administra el usuario (cargo de directiva)
 */
export const fetchManaged = async (userId) => {
  const clubes = await clubRepository.findManagedByUser(userId);
  const miembros = await membershipRepository.countActiveByClub();
  const actividades = await clubRepository.countPublishedActivities();
  const solicitudes = await membershipRepository.countPendingByClub();
  return clubes.map((club) => formatearClub(club, {
    miembros: miembros[club.id],
    actividades: actividades[club.id],
    solicitudes: solicitudes[club.id]
  }));
};

async function validarPerfil(datos) {
  const nombre = (datos.nombre || '').trim();
  const anio = Number(datos.fundacion);
  if (!nombre) throw new ErrorApi(400, 'El nombre del club es obligatorio.');
  if (nombre.length > 80) throw new ErrorApi(400, 'El nombre no puede pasar de 80 caracteres.');
  if (!(datos.descripcionBreve || '').trim()) throw new ErrorApi(400, 'La descripción es obligatoria.');
  if (datos.fundacion && (!Number.isInteger(anio) || anio < 1962 || anio > new Date().getFullYear())) {
    throw new ErrorApi(400, 'El año de fundación no es válido.');
  }
  const categoria = await catalogRepository.findCategoryByName(datos.categoria);
  if (!categoria) throw new ErrorApi(400, 'Selecciona una categoría válida.');
  return {
    name: nombre,
    description: datos.descripcionBreve.trim(),
    mission: (datos.mision || '').trim() || null,
    foundation_year: datos.fundacion ? anio : null,
    contact_email: (datos.correo || '').trim() || null,
    meeting_place: (datos.lugar || '').trim() || null,
    category_id: categoria.id
  };
}

/**
 * Registrar un club. Quien lo registra queda como presidente.
 */
export const create = async (userId, datos) => {
  const campos = await validarPerfil(datos);
  const slug = crearSlug(campos.name);
  if (await clubRepository.findBySlugSimple(slug)) throw new ErrorApi(400, 'Ya existe un club con ese nombre.');

  await clubRepository.transaction(async (transaction) => {
    const club = await clubRepository.create({
      ...campos, slug, club_status_id: ESTADOS_ID.activo, admission_type_id: INGRESO_ID.aprobacion, created_by: userId
    }, { transaction });
    await membershipRepository.create({ user_id: userId, club_id: club.id, member_role_id: 1, membership_status_id: 1 }, { transaction });
    await clubRepository.saveInstagram(club.id, urlInstagram(datos.instagram), { transaction });
  });
  return await fetchBySlug(slug);
};

export const updateProfile = async (userId, slug, datos) => {
  const club = await clubRepository.findBySlugSimple(slug);
  await verificarDirectiva(userId, club);
  const campos = await validarPerfil(datos);
  await clubRepository.update(club, campos);
  await clubRepository.saveInstagram(club.id, urlInstagram(datos.instagram));
  return await fetchBySlug(slug);
};

/**
 * Configuración de ingreso y estado del club
 */
export const updateAdmission = async (userId, slug, datos) => {
  const club = await clubRepository.findBySlugSimple(slug);
  await verificarDirectiva(userId, club);
  if (!INGRESO_ID[datos.modalidad]) throw new ErrorApi(400, 'Modalidad de ingreso no válida.');
  if (!ESTADOS_ID[datos.estadoClub]) throw new ErrorApi(400, 'Estado del club no válido.');
  await clubRepository.update(club, {
    admission_type_id: INGRESO_ID[datos.modalidad],
    club_status_id: ESTADOS_ID[datos.estadoClub]
  });
  return await fetchBySlug(slug);
};

/**
 * Galería del club (máximo 12 imágenes). No hay carga de archivos: se guardan las rutas.
 */
export const updateImages = async (userId, slug, imagenes = []) => {
  const club = await clubRepository.findBySlugSimple(slug);
  await verificarDirectiva(userId, club);
  if (imagenes.length > 12) throw new ErrorApi(400, 'La galería admite como máximo 12 imágenes.');
  await clubRepository.replaceImages(club.id, imagenes);
  return await fetchBySlug(slug);
};

export const remove = async (userId, slug) => {
  const club = await clubRepository.findBySlugSimple(slug);
  await verificarDirectiva(userId, club);
  return await clubRepository.delete(club);
};
