// admin/apis/catalogs_apis.js
import * as catalogService from '../services/catalogs_services.js';
import { responderOk, responderError } from '../../configs/helpers.js';

/**
 * Obtener los catálogos (categorías, roles internos, tipos de actividad, etc.)
 */
export async function listCatalogs(req, res) {
  try {
    const result = await catalogService.fetchAll();
    return responderOk(res, 200, 'Catálogos listados con éxito', result);
  } catch (error) {
    return responderError(res, error, 'Error al listar los catálogos');
  }
}
