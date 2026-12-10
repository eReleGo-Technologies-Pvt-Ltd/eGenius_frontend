import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/religions/etpl (list, get, create, update, remove)
export const religionApi = createResourceApi(ENDPOINTS.RELIGION.BASE);
