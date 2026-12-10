import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/nationalities/etpl (list, get, create, update, remove)
export const nationalityApi = createResourceApi(ENDPOINTS.NATIONALITY.BASE);
