import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/designations/etpl (list, get, create, update, remove)
export const designationApi = createResourceApi(ENDPOINTS.DESIGNATION.BASE);
