import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: GET /v1/template-tokens/etpl?module=&instituteId= -> { modules: [{ module, tokens: [text] }], feeCategories: [{ token, id }], feeHeadings: [{ token, id }] }
export const templateTokenApi = {
  tokens: (params) => api.get(ENDPOINTS.TEMPLATE_TOKEN.BASE, { params }),
};
