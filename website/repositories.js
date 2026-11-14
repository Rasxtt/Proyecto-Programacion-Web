// website/repositories.js
// Acceso a datos de la HU-1 (cuenta y acceso).
import { Op } from 'sequelize';
import {
  User, Role, Career, Interest, UserInterest, PasswordReset, Membership, MemberRole, Registration, Attendance
} from '../admin/models/index.js';

const showLogs = process.env.SHOW_DB_ERRORS === 'true' || process.env.NODE_ENV === 'development';

class UserRepository {
  /**
   * Busca un usuario por correo con su rol, carrera, intereses y membresías activas
   */
  async findByEmail(email) {
    try {
      return await User.findOne({
        where: { email: email.toLowerCase() },
        include: [
          { model: Role, as: 'role' },
          { model: Career, as: 'career' },
          { model: Interest, as: 'interests', through: { attributes: [] } },
          {
            model: Membership,
            as: 'memberships',
            where: { membership_status_id: 1 },
            required: false,
            include: [{ model: MemberRole, as: 'member_role' }]
          }
        ]
      });
    } catch (error) {
      if (showLogs) console.error('🔥 [UserRepo.findByEmail] Error:', error);
      throw error;
    }
  }

  /**
   * Busca un usuario por ID con la misma información
   */
  async findById(id) {
    try {
      const user = await User.findByPk(id, { attributes: ['email'] });
      if (!user) return null;
      return await this.findByEmail(user.email);
    } catch (error) {
      if (showLogs) console.error(`🔥 [UserRepo.findById] Error (id: ${id}):`, error);
      throw error;
    }
  }

  async create(data, interestIds = []) {
    try {
      const user = await User.create(data);
      if (interestIds.length > 0) {
        await UserInterest.bulkCreate(interestIds.map((interestId) => ({ user_id: user.id, interest_id: interestId })));
      }
      return user;
    } catch (error) {
      if (showLogs) console.error('🔥 [UserRepo.create] Error:', error);
      throw error;
    }
  }

  async update(id, data) {
    try {
      const user = await User.findByPk(id);
      if (!user) return null;
      return await user.update(data);
    } catch (error) {
      if (showLogs) console.error(`🔥 [UserRepo.update] Error (id: ${id}):`, error);
      throw error;
    }
  }

  /**
   * Reemplaza los intereses del usuario
   */
  async replaceInterests(userId, interestIds) {
    try {
      await UserInterest.destroy({ where: { user_id: userId } });
      if (interestIds.length > 0) {
        await UserInterest.bulkCreate(interestIds.map((interestId) => ({ user_id: userId, interest_id: interestId })));
      }
    } catch (error) {
      if (showLogs) console.error(`🔥 [UserRepo.replaceInterests] Error (userId: ${userId}):`, error);
      throw error;
    }
  }

  async findCareers() {
    return await Career.findAll({ order: [['name', 'ASC']] });
  }

  async findInterests() {
    return await Interest.findAll({ order: [['name', 'ASC']] });
  }

  async findInterestsByNames(names) {
    return await Interest.findAll({ where: { name: { [Op.in]: names } } });
  }

  /**
   * Números del perfil en "Mi cuenta": clubes, inscripciones del año y asistencia
   */
  async findStats(userId) {
    try {
      const clubes = await Membership.count({ where: { user_id: userId, membership_status_id: 1 } });
      const inscripciones = await Registration.count({
        where: { user_id: userId, registered_at: { [Op.gte]: new Date(new Date().getFullYear(), 0, 1) } }
      });
      const marcadas = await Attendance.findAll({
        include: [{ model: Registration, as: 'registration', where: { user_id: userId }, attributes: [] }]
      });
      const asistidas = marcadas.filter((item) => item.attended).length;
      const asistencia = marcadas.length > 0 ? Math.round((asistidas / marcadas.length) * 100) : null;
      return { clubes, inscripciones, asistencia };
    } catch (error) {
      if (showLogs) console.error(`🔥 [UserRepo.findStats] Error (userId: ${userId}):`, error);
      throw error;
    }
  }

  // ---------------- Recuperación de contraseña ----------------

  async createPasswordReset(data) {
    try {
      return await PasswordReset.create(data);
    } catch (error) {
      if (showLogs) console.error('🔥 [UserRepo.createPasswordReset] Error:', error);
      throw error;
    }
  }

  /**
   * Busca un enlace de recuperación vigente (no usado y sin vencer)
   */
  async findValidPasswordReset(token) {
    try {
      return await PasswordReset.findOne({
        where: { token, used_at: null, expires_at: { [Op.gt]: new Date() } }
      });
    } catch (error) {
      if (showLogs) console.error('🔥 [UserRepo.findValidPasswordReset] Error:', error);
      throw error;
    }
  }
}

export default new UserRepository();
