import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/content-pages/etpl (list, get, create, update, remove; deleted / restore / restore-all exist but the Blade has none) and
// POST /v1/content-pages/etpl/{id}/toggle-status (ACTIVE <-> INACTIVE).
export const contentPageApi = createResourceApi(ENDPOINTS.CONTENT_PAGE.BASE, {
  toggleStatus: (id) => api.post(ENDPOINTS.CONTENT_PAGE.TOGGLE_STATUS(id), undefined, { includeMessage: true }),
});
