// admin/services/announcements_services.js
// Reglas de la HU-6: tablón del club, anuncios y comentarios.
import announcementRepository from '../repositories/announcements_repositories.js';
import membershipRepository from '../repositories/memberships_repositories.js';
import clubRepository from '../repositories/clubs_repositories.js';
import { verificarDirectiva } from './clubs_services.js';
import { fechaCorta } from './memberships_services.js';
import { ErrorApi } from '../../configs/helpers.js';

const PRIORIDADES = { 1: 'alta', 2: 'media', 3: 'informativo' };
const PRIORIDADES_ID = { alta: 1, media: 2, informativo: 3 };
const VISIBILIDADES = { 1: 'miembros', 2: 'publica' };
const VISIBILIDADES_ID = { miembros: 1, publica: 2 };

// Date -> "2026-09-03T14:20" (el formato que usa el tablón en el frontend)
function fechaLocal(fecha) {
  const d = new Date(fecha);
  const dos = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

function nombre(usuario) {
  return `${usuario.first_names} ${usuario.last_names}`;
}

function iniciales(usuario) {
  return `${usuario.first_names[0]}${usuario.last_names[0]}`.toUpperCase();
}

async function formatearAnuncio(anuncio, slug) {
  // El cargo del autor sale de su membresía en el club (ej. "presidencia")
  const membresia = await membershipRepository.findActiveByUserAndClub(anuncio.author_id, anuncio.club_id);
  return {
    id: String(anuncio.id),
    clubId: slug,
    titulo: anuncio.title,
    contenido: anuncio.content,
    fecha: fechaLocal(anuncio.published_at),
    prioridad: PRIORIDADES[anuncio.priority_id],
    visibilidad: VISIBILIDADES[anuncio.visibility_id],
    fijado: anuncio.is_pinned,
    autor: nombre(anuncio.author),
    autorId: anuncio.author_id,
    cargo: membresia ? membresia.member_role.name.toLowerCase() : ''
  };
}

function formatearComentario(comentario, userId) {
  return {
    id: String(comentario.id),
    anuncioId: String(comentario.announcement_id),
    autor: nombre(comentario.user),
    iniciales: iniciales(comentario.user),
    texto: comentario.content,
    fecha: fechaLocal(comentario.created_at),
    // Al crearse, Sequelize guarda la misma hora en ambas columnas; si cambió, se editó
    editado: new Date(comentario.updated_at).getTime() !== new Date(comentario.created_at).getTime(),
    propio: comentario.user_id === userId
  };
}

async function clubPorSlug(slug) {
  const club = await clubRepository.findBySlugSimple(slug);
  if (!club) throw new ErrorApi(404, 'Club no encontrado');
  return club;
}

/**
 * Tablón completo del club para un miembro o para la directiva.
 * Si el usuario no es miembro, se devuelve puedeVer: false y sin anuncios.
 */
export const fetchBoard = async (user, slug) => {
  const club = await clubPorSlug(slug);
  const membresia = await membershipRepository.findActiveByUserAndClub(user.id, club.id);
  const esDirectiva = Boolean(membresia && membresia.member_role.is_board);
  const miembros = (await membershipRepository.countActiveByClub())[club.id] || 0;

  const resultado = {
    club: { slug: club.slug, nombre: club.name },
    miembros,
    esDirectiva,
    puedeVer: Boolean(membresia),
    membresia: membresia ? { desde: fechaCorta(membresia.joined_at), rol: membresia.member_role.name.toLowerCase() } : null,
    usuario: { nombre: user.nombre, iniciales: user.iniciales },
    anuncios: [],
    comentarios: []
  };
  if (!membresia) return resultado;

  const anuncios = await announcementRepository.findByClub(club.id);
  const comentarios = await announcementRepository.findCommentsByAnnouncements(anuncios.map((anuncio) => anuncio.id));
  for (const anuncio of anuncios) resultado.anuncios.push(await formatearAnuncio(anuncio, club.slug));
  resultado.comentarios = comentarios.map((comentario) => formatearComentario(comentario, user.id));
  return resultado;
};

/**
 * Anuncios públicos (se muestran en la ficha del club, sin iniciar sesión)
 */
export const fetchPublic = async (slug) => {
  const club = await clubPorSlug(slug);
  const anuncios = await announcementRepository.findByClub(club.id, true);
  const resultado = [];
  for (const anuncio of anuncios) resultado.push(await formatearAnuncio(anuncio, club.slug));
  return resultado;
};

function validarAnuncio(datos) {
  const titulo = (datos.titulo || '').trim();
  const contenido = (datos.contenido || '').trim();
  if (!titulo) throw new ErrorApi(400, 'El título es obligatorio.');
  if (titulo.length > 100) throw new ErrorApi(400, 'El título no puede pasar de 100 caracteres.');
  if (contenido.length < 10) throw new ErrorApi(400, 'El contenido debe tener al menos 10 caracteres.');
  if (!PRIORIDADES_ID[datos.prioridad]) throw new ErrorApi(400, 'Selecciona una prioridad válida.');
  if (!VISIBILIDADES_ID[datos.visibilidad]) throw new ErrorApi(400, 'Selecciona una visibilidad válida.');
  return {
    title: titulo,
    content: contenido,
    priority_id: PRIORIDADES_ID[datos.prioridad],
    visibility_id: VISIBILIDADES_ID[datos.visibilidad],
    is_pinned: Boolean(datos.fijado)
  };
}

export const createAnnouncement = async (userId, slug, datos) => {
  const club = await clubPorSlug(slug);
  await verificarDirectiva(userId, club);
  const anuncio = await announcementRepository.create({ ...validarAnuncio(datos), club_id: club.id, author_id: userId });
  return { id: String(anuncio.id) };
};

async function anuncioDeLaDirectiva(userId, id) {
  const anuncio = await announcementRepository.findById(id);
  if (!anuncio) throw new ErrorApi(404, 'Anuncio no encontrado');
  await verificarDirectiva(userId, { id: anuncio.club_id });
  return anuncio;
}

export const updateAnnouncement = async (userId, id, datos) => {
  const anuncio = await anuncioDeLaDirectiva(userId, id);
  await announcementRepository.update(anuncio, validarAnuncio(datos));
  return { id: String(anuncio.id) };
};

export const deleteAnnouncement = async (userId, id) => {
  const anuncio = await anuncioDeLaDirectiva(userId, id);
  return await announcementRepository.delete(anuncio);
};

// ---------------- Comentarios ----------------

function validarComentario(texto = '') {
  const contenido = texto.trim();
  if (!contenido) throw new ErrorApi(400, 'Escribe un comentario antes de enviarlo.');
  if (contenido.length > 1000) throw new ErrorApi(400, 'El comentario admite hasta 1000 caracteres.');
  return contenido;
}

/**
 * Comentan los miembros activos del club (la directiva también es miembro)
 */
export const createComment = async (userId, announcementId, texto) => {
  const anuncio = await announcementRepository.findById(announcementId);
  if (!anuncio) throw new ErrorApi(404, 'Anuncio no encontrado');
  if (!(await membershipRepository.isActiveMember(userId, anuncio.club_id))) {
    throw new ErrorApi(403, 'Solo los miembros del club pueden comentar.');
  }
  await announcementRepository.createComment({ content: validarComentario(texto), announcement_id: anuncio.id, user_id: userId });
  return true;
};

async function comentarioPropio(userId, id) {
  const comentario = await announcementRepository.findCommentById(id);
  if (!comentario) throw new ErrorApi(404, 'Comentario no encontrado');
  if (comentario.user_id !== userId) throw new ErrorApi(403, 'Solo puedes modificar tus propios comentarios.');
  return comentario;
}

export const updateComment = async (userId, id, texto) => {
  const comentario = await comentarioPropio(userId, id);
  await announcementRepository.updateComment(comentario, { content: validarComentario(texto) });
  return true;
};

export const deleteComment = async (userId, id) => {
  const comentario = await comentarioPropio(userId, id);
  return await announcementRepository.deleteComment(comentario);
};
