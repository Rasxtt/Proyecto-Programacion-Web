// admin/repositories/activities_repositories.js
import { Op } from 'sequelize';
import { Activity, Club, ActivityType, ActivityStatus, Registration, Membership, MemberRole } from '../models/index.js';

const showLogs = process.env.SHOW_DB_ERRORS === 'true' || process.env.NODE_ENV === 'development';

export const ESTADO_BORRADOR = 1;
export const ESTADO_PUBLICADA = 2;
export const ESTADO_CERRADA = 3;
export const ESTADO_CANCELADA = 4;

const includeBase = [
  { model: Club, as: 'club', attributes: ['id', 'slug', 'name'] },
  { model: ActivityType, as: 'type' },
  { model: ActivityStatus, as: 'status' }
];

class ActivityRepository {
  /**
   * Actividades visibles: todas menos los borradores, y además los borradores
   * de los clubes indicados (los que administra el usuario).
   */
  async findVisible(clubIdsDirectiva = []) {
    try {
      return await Activity.findAll({
        where: {
          [Op.or]: [
            { activity_status_id: { [Op.ne]: ESTADO_BORRADOR } },
            { club_id: { [Op.in]: clubIdsDirectiva } }
          ]
        },
        include: includeBase,
        order: [['activity_date', 'ASC'], ['start_time', 'ASC']]
      });
    } catch (error) {
      if (showLogs) console.error('🔥 [ActivityRepo.findVisible] Error:', error);
      throw error;
    }
  }

  async findById(id) {
    try {
      return await Activity.findByPk(id, { include: includeBase });
    } catch (error) {
      if (showLogs) console.error(`🔥 [ActivityRepo.findById] Error (id: ${id}):`, error);
      throw error;
    }
  }

  /**
   * Inscritos confirmados y en lista de espera de cada actividad:
   * { activity_id: { inscritos, espera } }
   */
  async countRegistrations() {
    const filas = await Registration.count({ group: ['activity_id', 'registration_status_id'] });
    const conteo = {};
    filas.forEach((fila) => {
      conteo[fila.activity_id] = conteo[fila.activity_id] || { inscritos: 0, espera: 0 };
      if (fila.registration_status_id === 1) conteo[fila.activity_id].inscritos = Number(fila.count);
      if (fila.registration_status_id === 2) conteo[fila.activity_id].espera = Number(fila.count);
    });
    return conteo;
  }

  /**
   * IDs de los clubes donde el usuario tiene un cargo de directiva
   */
  async findBoardClubIds(userId) {
    const membresias = await Membership.findAll({
      where: { user_id: userId, membership_status_id: 1 },
      include: [{ model: MemberRole, as: 'member_role', where: { is_board: true } }]
    });
    return membresias.map((membresia) => membresia.club_id);
  }

  async create(data) {
    try {
      return await Activity.create(data);
    } catch (error) {
      if (showLogs) console.error('🔥 [ActivityRepo.create] Error:', error);
      throw error;
    }
  }

  async update(activity, data) {
    try {
      return await activity.update(data);
    } catch (error) {
      if (showLogs) console.error('🔥 [ActivityRepo.update] Error:', error);
      throw error;
    }
  }

  async delete(activity) {
    try {
      await activity.destroy();
      return true;
    } catch (error) {
      if (showLogs) console.error('🔥 [ActivityRepo.delete] Error:', error);
      throw error;
    }
  }
}

export default new ActivityRepository();
