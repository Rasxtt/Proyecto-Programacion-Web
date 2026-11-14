// admin/repositories/announcements_repositories.js
import { Announcement, Comment, User } from '../models/index.js';

const showLogs = process.env.SHOW_DB_ERRORS === 'true' || process.env.NODE_ENV === 'development';

export const VISIBILIDAD_PUBLICA = 2;

class AnnouncementRepository {
  /**
   * Anuncios del club (opcionalmente solo los públicos), con su autor
   */
  async findByClub(clubId, soloPublicos = false) {
    try {
      const where = { club_id: clubId };
      if (soloPublicos) where.visibility_id = VISIBILIDAD_PUBLICA;
      return await Announcement.findAll({
        where,
        include: [{ model: User, as: 'author', attributes: ['id', 'first_names', 'last_names'] }],
        order: [['is_pinned', 'DESC'], ['published_at', 'DESC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [AnnouncementRepo.findByClub] Error (clubId: ${clubId}):`, error);
      throw error;
    }
  }

  async findById(id) {
    return await Announcement.findByPk(id);
  }

  /**
   * Comentarios de varios anuncios, con su autor
   */
  async findCommentsByAnnouncements(announcementIds) {
    try {
      return await Comment.findAll({
        where: { announcement_id: announcementIds },
        include: [{ model: User, as: 'user', attributes: ['id', 'first_names', 'last_names'] }],
        order: [['created_at', 'ASC']]
      });
    } catch (error) {
      if (showLogs) console.error('🔥 [AnnouncementRepo.findCommentsByAnnouncements] Error:', error);
      throw error;
    }
  }

  async findCommentById(id) {
    return await Comment.findByPk(id);
  }

  async create(data) {
    try {
      return await Announcement.create(data);
    } catch (error) {
      if (showLogs) console.error('🔥 [AnnouncementRepo.create] Error:', error);
      throw error;
    }
  }

  async update(announcement, data) {
    return await announcement.update(data);
  }

  async delete(announcement) {
    // Los comentarios se borran solos por el ON DELETE CASCADE
    await announcement.destroy();
    return true;
  }

  async createComment(data) {
    try {
      return await Comment.create(data);
    } catch (error) {
      if (showLogs) console.error('🔥 [AnnouncementRepo.createComment] Error:', error);
      throw error;
    }
  }

  async updateComment(comment, data) {
    return await comment.update(data);
  }

  async deleteComment(comment) {
    await comment.destroy();
    return true;
  }
}

export default new AnnouncementRepository();
