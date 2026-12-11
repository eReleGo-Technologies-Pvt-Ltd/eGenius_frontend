import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/service-employees/etpl (list, get, create, update, remove = soft delete; deleted / restore / restore-all exist but no Blade uses them),
// POST /v1/service-employees/etpl/{id}/toggle-status (ACTIVE <-> INACTIVE, answers the new status),
// GET /v1/options/etpl/service-roles ([{ id, label, name }]) and GET /v1/options/etpl/service-employees ([{ id, name, employeeId }]).
export const serviceEmployeeApi = createResourceApi(ENDPOINTS.SERVICE_EMPLOYEE.BASE, {
  toggleStatus: (id) => api.post(ENDPOINTS.SERVICE_EMPLOYEE.TOGGLE_STATUS(id), undefined, { includeMessage: true }),
  roleOptions: () => api.get(ENDPOINTS.SERVICE_EMPLOYEE.ROLE_OPTIONS),
  reportingManagerOptions: () => api.get(ENDPOINTS.SERVICE_EMPLOYEE.REPORTING_MANAGER_OPTIONS),
});
