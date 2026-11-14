// admin/services/catalogs_services.js
import catalogRepository from '../repositories/catalogs_repositories.js';

/**
 * Catálogos para los formularios (listas de opciones)
 */
export const fetchAll = async () => {
  const catalogos = await catalogRepository.findAll();
  const aJSON = (lista) => lista.map((item) => item.toJSON());
  return {
    categorias: aJSON(catalogos.categories),
    estadosClub: aJSON(catalogos.clubStatuses),
    tiposIngreso: aJSON(catalogos.admissionTypes),
    rolesMiembro: aJSON(catalogos.memberRoles),
    tiposActividad: aJSON(catalogos.activityTypes),
    estadosActividad: aJSON(catalogos.activityStatuses),
    prioridades: aJSON(catalogos.priorities),
    visibilidades: aJSON(catalogos.visibilities)
  };
};
