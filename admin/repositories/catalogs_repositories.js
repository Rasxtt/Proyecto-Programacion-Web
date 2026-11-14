// admin/repositories/catalogs_repositories.js
import {
  Category, ClubStatus, AdmissionType, MemberRole, ActivityType, ActivityStatus, Priority, Visibility
} from '../models/index.js';

const showLogs = process.env.SHOW_DB_ERRORS === 'true' || process.env.NODE_ENV === 'development';

class CatalogRepository {
  /**
   * Obtiene todas las tablas de catálogo que usan los formularios
   */
  async findAll() {
    try {
      const orden = { order: [['id', 'ASC']] };
      return {
        categories: await Category.findAll(orden),
        clubStatuses: await ClubStatus.findAll(orden),
        admissionTypes: await AdmissionType.findAll(orden),
        memberRoles: await MemberRole.findAll(orden),
        activityTypes: await ActivityType.findAll(orden),
        activityStatuses: await ActivityStatus.findAll(orden),
        priorities: await Priority.findAll(orden),
        visibilities: await Visibility.findAll(orden)
      };
    } catch (error) {
      if (showLogs) console.error('🔥 [CatalogRepo.findAll] Error:', error);
      throw error;
    }
  }

  async findCategoryByName(name) {
    return await Category.findOne({ where: { name } });
  }

  async findActivityTypeByName(name) {
    return await ActivityType.findOne({ where: { name } });
  }

  async findActivityStatusByName(name) {
    return await ActivityStatus.findOne({ where: { name } });
  }

  async findMemberRoleByName(name) {
    return await MemberRole.findOne({ where: { name } });
  }
}

export default new CatalogRepository();
