import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

const WITH_MESSAGE = { includeMessage: true };

// Swagger: /v1/module-tutorials/etpl (list, get, create { tutorials: [...] }, update, remove), GET .../modules ([{ id, name }], the Module dropdown)
// and PATCH .../{id}/status (switches ACTIVE / INACTIVE and answers the new status).
export const moduleTutorialApi = createResourceApi(ENDPOINTS.MODULE_TUTORIAL.BASE, {
  modules: () => api.get(ENDPOINTS.MODULE_TUTORIAL.MODULES),
  toggleStatus: (id) => api.patch(ENDPOINTS.MODULE_TUTORIAL.TOGGLE_STATUS(id), undefined, WITH_MESSAGE),
});
