import { api } from '../core/httpClient.js';
import { ENDPOINTS } from '../core/endpoints.js';

// Dropdowns shared by the template pages.
// Swagger: GET /v1/options/etpl/sms-modules ([{ label, name }], also the module list of the email templates), GET /v1/options/etpl/roles ([{ id, label, name }]),
// GET /v1/options/etpl/template-categories ([{ id, label, name }]) and GET /v1/options/etpl/template-subcategories?categoryId= ([{ id, label, name }]).
export const templateOptionApi = {
  modules: () => api.get(ENDPOINTS.TEMPLATE_OPTION.MODULES),
  roles: () => api.get(ENDPOINTS.TEMPLATE_OPTION.ROLES),
  categories: () => api.get(ENDPOINTS.TEMPLATE_OPTION.CATEGORIES),
  subcategories: (categoryId) => api.get(ENDPOINTS.TEMPLATE_OPTION.SUBCATEGORIES, { params: { categoryId } }),
};
