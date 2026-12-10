import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/blood-groups/etpl (list, get, create, update, remove)
export const bloodGroupApi = createResourceApi(ENDPOINTS.BLOOD_GROUP.BASE);
