import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/standard-years/etpl (list, get, create, update, remove)
export const standardYearApi = createResourceApi(ENDPOINTS.STANDARD_YEAR.BASE);
