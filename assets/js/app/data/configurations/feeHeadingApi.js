import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/fee-headings/etpl (list, get, create { feeCategoryId, names: [...] }, update { name }, remove) and
// GET .../categories ([{ id, name }], the "Fee Category" dropdown). The list also accepts a feeCategoryId filter; the Blade has none, so it is not passed.
export const feeHeadingApi = createResourceApi(ENDPOINTS.FEE_HEADING.BASE, {
  categories: () => api.get(ENDPOINTS.FEE_HEADING.CATEGORIES),
});
