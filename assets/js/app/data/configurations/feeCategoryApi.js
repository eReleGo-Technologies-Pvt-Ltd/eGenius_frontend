import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/fee-categories/etpl (list, get, create { categories: [{ labelId, name }] }, update { labelId, name }, remove) and
// GET .../labels ([{ id, label }], the "Fee Category Label" dropdown)
export const feeCategoryApi = createResourceApi(ENDPOINTS.FEE_CATEGORY.BASE, {
  labels: () => api.get(ENDPOINTS.FEE_CATEGORY.LABELS),
});
