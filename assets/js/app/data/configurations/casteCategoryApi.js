import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/caste-categories/etpl (list, get, create, update, remove)
export const casteCategoryApi = createResourceApi(ENDPOINTS.CASTE_CATEGORY.BASE);
