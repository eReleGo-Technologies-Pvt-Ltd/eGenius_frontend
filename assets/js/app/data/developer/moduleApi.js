import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/modules/etpl (list, get, create, update, remove) and GET /v1/modules/etpl/options ([{ id, moduleLabel, displayName }], the parent dropdown);
// GET /v1/modules/etpl/institution-modules?institutionIds= (the same shape: the top-level modules switched on for those institutions, used by the notification page)
export const moduleApi = createResourceApi(ENDPOINTS.MODULE.BASE, {
  options: () => api.get(ENDPOINTS.MODULE.OPTIONS),
  institutionModules: (institutionIds) => api.get(ENDPOINTS.MODULE.INSTITUTION_MODULES, { params: { institutionIds } }),
});
