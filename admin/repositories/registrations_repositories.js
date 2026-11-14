// admin/repositories/registrations_repositories.js
import sequelize from '../../configs/database.js';
import { Registration, Activity, Club, User, Career, Attendance, AttendanceSheet } from '../models/index.js';

const showLogs = process.env.SHOW_DB_ERRORS === 'true' || process.env.NODE_ENV === 'development';

export const INSCRIPCION_CONFIRMADA = 1;
export const INSCRIPCION_ESPERA = 2;
export const INSCRIPCION_CANCELADA = 3;

class RegistrationRepository {
  /**
   * Inscripciones del usuario con su actividad y su asistencia
   */
  async findByUser(userId) {
    try {
      return await Registration.findAll({
        where: { user_id: userId },
        include: [
          { model: Activity, as: 'activity', attributes: ['id', 'club_id'] },
          { model: Attendance, as: 'attendance' }
        ],
        order: [['registered_at', 'DESC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [RegistrationRepo.findByUser] Error (userId: ${userId}):`, error);
      throw error;
    }
  }

  async findById(id) {
    return await Registration.findByPk(id);
  }

  async findByUserAndActivity(userId, activityId) {
    return await Registration.findOne({ where: { user_id: userId, activity_id: activityId } });
  }

  async countConfirmed(activityId) {
    return await Registration.count({ where: { activity_id: activityId, registration_status_id: INSCRIPCION_CONFIRMADA } });
  }

  /**
   * Lista de espera de la actividad, en orden de posición
   */
  async findWaitlist(activityId, options = {}) {
    return await Registration.findAll({
      where: { activity_id: activityId, registration_status_id: INSCRIPCION_ESPERA },
      order: [['waitlist_position', 'ASC'], ['registered_at', 'ASC']],
      ...options
    });
  }

  /**
   * Inscritos de la actividad (confirmados y en espera) con su carrera y asistencia
   */
  async findByActivity(activityId) {
    try {
      return await Registration.findAll({
        where: { activity_id: activityId, registration_status_id: [INSCRIPCION_CONFIRMADA, INSCRIPCION_ESPERA] },
        include: [
          { model: User, as: 'user', attributes: ['id', 'first_names', 'last_names'], include: [{ model: Career, as: 'career' }] },
          { model: Attendance, as: 'attendance' }
        ],
        order: [['waitlist_position', 'ASC'], ['registered_at', 'ASC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [RegistrationRepo.findByActivity] Error (activityId: ${activityId}):`, error);
      throw error;
    }
  }

  async create(data, options = {}) {
    try {
      return await Registration.create(data, options);
    } catch (error) {
      if (showLogs) console.error('🔥 [RegistrationRepo.create] Error:', error);
      throw error;
    }
  }

  async update(registration, data, options = {}) {
    return await registration.update(data, options);
  }

  // ---------------- Asistencia ----------------

  async findSheet(activityId) {
    return await AttendanceSheet.findOne({
      where: { activity_id: activityId },
      include: [{ model: User, as: 'closer', attributes: ['first_names', 'last_names'] }]
    });
  }

  async createSheet(activityId, options = {}) {
    return await AttendanceSheet.create({ activity_id: activityId }, options);
  }

  /**
   * Guarda la marca de asistencia de una inscripción (la crea o la actualiza)
   */
  async saveAttendance(registrationId, attended, markedBy, options = {}) {
    const existente = await Attendance.findOne({ where: { registration_id: registrationId }, ...options });
    if (existente) return await existente.update({ attended, marked_at: new Date(), marked_by: markedBy }, options);
    return await Attendance.create({ registration_id: registrationId, attended, marked_by: markedBy }, options);
  }

  async deleteAttendance(registrationId, options = {}) {
    return await Attendance.destroy({ where: { registration_id: registrationId }, ...options });
  }

  async transaction(callback) {
    return await sequelize.transaction(callback);
  }
}

export default new RegistrationRepository();
