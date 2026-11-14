// admin/repositories/clubs_repositories.js
import sequelize from '../../configs/database.js';
import {
  Club, Category, ClubStatus, AdmissionType, ClubImage, ClubSocialLink, SocialNetwork,
  Activity, Membership, MemberRole
} from '../models/index.js';

const showLogs = process.env.SHOW_DB_ERRORS === 'true' || process.env.NODE_ENV === 'development';

export const ACTIVIDAD_PUBLICADA = 2;
const RED_INSTAGRAM = 1;

// Relaciones que se cargan siempre con un club
const includeBase = [
  { model: Category, as: 'category' },
  { model: ClubStatus, as: 'status' },
  { model: AdmissionType, as: 'admission_type' },
  { model: ClubSocialLink, as: 'social_links', include: [{ model: SocialNetwork, as: 'social_network' }] }
];

class ClubRepository {
  /**
   * Obtiene todos los clubes (directorio)
   */
  async findAll() {
    try {
      return await Club.findAll({ include: includeBase, order: [['name', 'ASC']] });
    } catch (error) {
      if (showLogs) console.error('🔥 [ClubRepo.findAll] Error:', error);
      throw error;
    }
  }

  /**
   * Busca un club por su slug (el identificador de la URL) con imágenes y actividades publicadas
   */
  async findBySlug(slug) {
    try {
      return await Club.findOne({
        where: { slug },
        include: [
          ...includeBase,
          { model: ClubImage, as: 'images' },
          { model: Activity, as: 'activities', required: false, where: { activity_status_id: ACTIVIDAD_PUBLICADA } }
        ],
        order: [[{ model: ClubImage, as: 'images' }, 'sort_order', 'ASC'], [{ model: Activity, as: 'activities' }, 'activity_date', 'ASC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [ClubRepo.findBySlug] Error (slug: ${slug}):`, error);
      throw error;
    }
  }

  async findBySlugSimple(slug) {
    return await Club.findOne({ where: { slug } });
  }

  /**
   * Clubes en los que el usuario tiene un cargo de directiva
   */
  async findManagedByUser(userId) {
    try {
      return await Club.findAll({
        include: [
          ...includeBase,
          {
            model: Membership, as: 'memberships', attributes: [],
            where: { user_id: userId, membership_status_id: 1 },
            include: [{ model: MemberRole, as: 'member_role', attributes: [], where: { is_board: true } }]
          }
        ],
        order: [['name', 'ASC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [ClubRepo.findManagedByUser] Error (userId: ${userId}):`, error);
      throw error;
    }
  }

  /**
   * Cantidad de actividades publicadas de cada club: { club_id: cantidad }
   */
  async countPublishedActivities() {
    const filas = await Activity.count({ where: { activity_status_id: ACTIVIDAD_PUBLICADA }, group: ['club_id'] });
    return Object.fromEntries(filas.map((fila) => [fila.club_id, Number(fila.count)]));
  }

  async create(data, options = {}) {
    try {
      return await Club.create(data, options);
    } catch (error) {
      if (showLogs) console.error('🔥 [ClubRepo.create] Error:', error);
      throw error;
    }
  }

  async update(club, data) {
    try {
      return await club.update(data);
    } catch (error) {
      if (showLogs) console.error('🔥 [ClubRepo.update] Error:', error);
      throw error;
    }
  }

  async delete(club) {
    try {
      await club.destroy();
      return true;
    } catch (error) {
      if (showLogs) console.error('🔥 [ClubRepo.delete] Error:', error);
      throw error;
    }
  }

  /**
   * Guarda (o borra, si viene vacío) el enlace de Instagram del club
   */
  async saveInstagram(clubId, url, options = {}) {
    await ClubSocialLink.destroy({ where: { club_id: clubId, social_network_id: RED_INSTAGRAM }, ...options });
    if (url) await ClubSocialLink.create({ club_id: clubId, social_network_id: RED_INSTAGRAM, url }, options);
  }

  /**
   * Reemplaza la galería del club por la lista recibida
   */
  async replaceImages(clubId, imagenes) {
    await sequelize.transaction(async (transaction) => {
      await ClubImage.destroy({ where: { club_id: clubId }, transaction });
      await ClubImage.bulkCreate(imagenes.map((imagen, indice) => ({
        club_id: clubId, url: imagen.url, caption: imagen.caption || null, sort_order: indice + 1
      })), { transaction });
    });
  }

  async transaction(callback) {
    return await sequelize.transaction(callback);
  }
}

export default new ClubRepository();
