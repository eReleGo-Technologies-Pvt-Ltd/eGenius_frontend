import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/divisions/etpl (list, get, create, update, remove)
export const divisionApi = createResourceApi(ENDPOINTS.DIVISION.BASE);
