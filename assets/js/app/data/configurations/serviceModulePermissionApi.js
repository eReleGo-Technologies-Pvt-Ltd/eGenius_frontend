import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/service-module-permissions/etpl
//   list()      GET  -> [{ roleId, roleName, modules }] (not paged; `modules` is a comma-separated string)
//   get(roleId) GET  /{roleId} -> { role: { id, label, displayName }, modules: ModuleNode[] } (404 for an unknown role)
//   create(body) POST { roleId, modules: [{ moduleId, actions }] } -> { data, message }
//   form()      GET  /form -> { modules: ModuleNode[], roles: [{ id, label, displayName }] }
// No update, delete, deleted or restore endpoint exists for this resource.
export const serviceModulePermissionApi = createResourceApi(ENDPOINTS.SERVICE_MODULE_PERMISSION.BASE, {
  form: () => api.get(ENDPOINTS.SERVICE_MODULE_PERMISSION.FORM),
});
