import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/standards/etpl (list, get, create, update, remove)
export const standardApi = createResourceApi(ENDPOINTS.STANDARD.BASE);
