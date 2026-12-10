import { api } from '../core/httpClient.js';
import { ENDPOINTS } from '../core/endpoints.js';

// Swagger: GET /v1/options/etpl/institutes ([{ id, name }]): the institute dropdown of several pages.
export const institutionOptionApi = {
  institutes: () => api.get(ENDPOINTS.INSTITUTION_OPTION.INSTITUTES),
};
