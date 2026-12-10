import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/roles/etpl (list, get, create, update, remove) and GET /v1/roles/etpl/role-labels (list of label strings)
export const roleApi = createResourceApi(ENDPOINTS.ROLE.BASE, {
  labels: () => api.get(ENDPOINTS.ROLE.LABELS),
});
