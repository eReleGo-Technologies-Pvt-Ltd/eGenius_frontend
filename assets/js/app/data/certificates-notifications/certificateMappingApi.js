import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/institution-certificate-mappings/etpl (list, get, create, update, remove; deleted / restore exist but the Blade has none),
// GET /v1/institution-certificate-mappings/etpl/tokens?institutionId= -> { entities: [{ entity, columns: [text] }], manualTokens: [text] }
export const certificateMappingApi = createResourceApi(ENDPOINTS.CERTIFICATE_MAPPING.BASE, {
  tokens: (institutionId) => api.get(ENDPOINTS.CERTIFICATE_MAPPING.TOKENS, { params: institutionId ? { institutionId } : {} }),
});
