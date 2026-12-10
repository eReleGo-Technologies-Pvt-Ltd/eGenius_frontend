import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/departments/etpl (list, get, create, update, remove)
export const departmentApi = createResourceApi(ENDPOINTS.DEPARTMENT.BASE);
