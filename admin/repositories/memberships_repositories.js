// admin/repositories/memberships_repositories.js
import sequelize from '../../configs/database.js';
import {
  Membership, MembershipRequest, MemberRole, Club, Category, User, Career,
  Attendance, Registration, Activity, AttendanceSheet
} from '../models/index.js';

const showLogs = process.env.SHOW_DB_ERRORS === 'true' || process.env.NODE_ENV === 'development';

// Estados de las tablas de catálogo (ver db/migrations/..._fill_catalogs.sql)
export const MEMBRESIA_ACTIVA = 1;
export const MEMBRESIA_RETIRADA = 2;
export const MEMBRESIA_REMOVIDA = 3;
export const SOLICITUD_PENDIENTE = 1;
export const SOLICITUD_APROBADA = 2;
export const SOLICITUD_RECHAZADA = 3;
export const SOLICITUD_RETIRADA = 4;
export const ROL_MIEMBRO = 5;

class MembershipRepository {
  // ---------------- Permisos ----------------

  /**
   * ¿El usuario es miembro activo del club?
   */
  async isActiveMember(userId, clubId) {
    const total = await Membership.count({
      where: { user_id: userId, club_id: clubId, membership_status_id: MEMBRESIA_ACTIVA }
    });
    return total > 0;
  }

  /**
   * ¿El usuario tiene un cargo de directiva (is_board) en el club?
   */
  async isBoardMember(userId, clubId) {
    const total = await Membership.count({
      where: { user_id: userId, club_id: clubId, membership_status_id: MEMBRESIA_ACTIVA },
      include: [{ model: MemberRole, as: 'member_role', where: { is_board: true } }]
    });
    return total > 0;
  }

  // ---------------- Membresías ----------------

  async findById(id) {
    try {
      return await Membership.findByPk(id, {
        include: [
          { model: MemberRole, as: 'member_role' },
          { model: User, as: 'user', attributes: ['id', 'first_names', 'last_names'] }
        ]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [MembershipRepo.findById] Error (id: ${id}):`, error);
      throw error;
    }
  }

  /**
   * Membresías activas del usuario, con su club y su rol
   */
  async findActiveByUser(userId) {
    try {
      return await Membership.findAll({
        where: { user_id: userId, membership_status_id: MEMBRESIA_ACTIVA },
        include: [
          { model: Club, as: 'club', include: [{ model: Category, as: 'category' }] },
          { model: MemberRole, as: 'member_role' }
        ],
        order: [['joined_at', 'DESC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [MembershipRepo.findActiveByUser] Error (userId: ${userId}):`, error);
      throw error;
    }
  }

  async findActiveByUserAndClub(userId, clubId) {
    return await Membership.findOne({
      where: { user_id: userId, club_id: clubId, membership_status_id: MEMBRESIA_ACTIVA },
      include: [{ model: MemberRole, as: 'member_role' }]
    });
  }

  /**
   * Miembros activos de un club, con su carrera y su rol interno
   */
  async findMembersByClub(clubId) {
    try {
      return await Membership.findAll({
        where: { club_id: clubId, membership_status_id: MEMBRESIA_ACTIVA },
        include: [
          { model: User, as: 'user', attributes: ['id', 'first_names', 'last_names'], include: [{ model: Career, as: 'career' }] },
          { model: MemberRole, as: 'member_role' }
        ],
        order: [['member_role_id', 'ASC'], ['joined_at', 'ASC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [MembershipRepo.findMembersByClub] Error (clubId: ${clubId}):`, error);
      throw error;
    }
  }

  /**
   * Cantidad de miembros activos de cada club: { club_id: cantidad }
   */
  async countActiveByClub() {
    const filas = await Membership.count({ where: { membership_status_id: MEMBRESIA_ACTIVA }, group: ['club_id'] });
    return Object.fromEntries(filas.map((fila) => [fila.club_id, Number(fila.count)]));
  }

  async create(data, options = {}) {
    try {
      return await Membership.create(data, options);
    } catch (error) {
      if (showLogs) console.error('🔥 [MembershipRepo.create] Error:', error);
      throw error;
    }
  }

  async update(membership, data, options = {}) {
    try {
      return await membership.update(data, options);
    } catch (error) {
      if (showLogs) console.error('🔥 [MembershipRepo.update] Error:', error);
      throw error;
    }
  }

  /**
   * Pasa a "Miembro" a quien tenga el rol indicado en el club (para cargos únicos)
   */
  async demoteRole(clubId, memberRoleId, options = {}) {
    return await Membership.update(
      { member_role_id: ROL_MIEMBRO },
      { where: { club_id: clubId, member_role_id: memberRoleId, membership_status_id: MEMBRESIA_ACTIVA }, ...options }
    );
  }

  /**
   * Asistencias de cada miembro a las actividades del club: { user_id: asistencias }
   * y cantidad de actividades del club con registro de asistencia.
   */
  async findAttendanceStats(clubId) {
    const marcadas = await Attendance.findAll({
      where: { attended: true },
      include: [{
        model: Registration, as: 'registration', attributes: ['user_id'],
        include: [{ model: Activity, as: 'activity', attributes: [], where: { club_id: clubId } }]
      }]
    });
    const porUsuario = {};
    marcadas.forEach((item) => {
      const userId = item.registration.user_id;
      porUsuario[userId] = (porUsuario[userId] || 0) + 1;
    });
    const actividades = await AttendanceSheet.count({
      include: [{ model: Activity, as: 'activity', where: { club_id: clubId } }]
    });
    return { porUsuario, actividades };
  }

  // ---------------- Solicitudes de ingreso ----------------

  async findRequestById(id) {
    return await MembershipRequest.findByPk(id);
  }

  /**
   * Solicitudes del usuario que no fueron aprobadas ni retiradas (pendientes y rechazadas)
   */
  async findOpenRequestsByUser(userId) {
    try {
      return await MembershipRequest.findAll({
        where: { user_id: userId, request_status_id: [SOLICITUD_PENDIENTE, SOLICITUD_RECHAZADA] },
        include: [{ model: Club, as: 'club', include: [{ model: Category, as: 'category' }] }],
        order: [['requested_at', 'DESC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [MembershipRepo.findOpenRequestsByUser] Error (userId: ${userId}):`, error);
      throw error;
    }
  }

  async findPendingRequest(userId, clubId) {
    return await MembershipRequest.findOne({
      where: { user_id: userId, club_id: clubId, request_status_id: SOLICITUD_PENDIENTE }
    });
  }

  /**
   * Bandeja de la directiva: solicitudes pendientes del club
   */
  async findPendingByClub(clubId) {
    try {
      return await MembershipRequest.findAll({
        where: { club_id: clubId, request_status_id: SOLICITUD_PENDIENTE },
        include: [{ model: User, as: 'user', attributes: ['id', 'first_names', 'last_names'], include: [{ model: Career, as: 'career' }] }],
        order: [['requested_at', 'DESC']]
      });
    } catch (error) {
      if (showLogs) console.error(`🔥 [MembershipRepo.findPendingByClub] Error (clubId: ${clubId}):`, error);
      throw error;
    }
  }

  /**
   * Cantidad de solicitudes pendientes de cada club: { club_id: cantidad }
   */
  async countPendingByClub() {
    const filas = await MembershipRequest.count({ where: { request_status_id: SOLICITUD_PENDIENTE }, group: ['club_id'] });
    return Object.fromEntries(filas.map((fila) => [fila.club_id, Number(fila.count)]));
  }

  async createRequest(data) {
    try {
      return await MembershipRequest.create(data);
    } catch (error) {
      if (showLogs) console.error('🔥 [MembershipRepo.createRequest] Error:', error);
      throw error;
    }
  }

  async updateRequest(request, data, options = {}) {
    return await request.update(data, options);
  }

  /**
   * Ejecuta varias operaciones juntas: si una falla, no se guarda ninguna
   */
  async transaction(callback) {
    return await sequelize.transaction(callback);
  }
}

export default new MembershipRepository();
