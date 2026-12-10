import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/service-roles/etpl (list, get, create, update, remove, deleted, restore, restoreAll)
export const serviceRoleApi = createResourceApi(ENDPOINTS.SERVICE_ROLE.BASE);
