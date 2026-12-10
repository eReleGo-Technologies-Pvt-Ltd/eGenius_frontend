import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/subjects/etpl (list, get, create { subjects: [...] }, update, remove) and GET /v1/subjects/etpl/types ([{ id, label, displayName }])
export const subjectApi = createResourceApi(ENDPOINTS.SUBJECT.BASE, {
  types: () => api.get(ENDPOINTS.SUBJECT.TYPES),
});
