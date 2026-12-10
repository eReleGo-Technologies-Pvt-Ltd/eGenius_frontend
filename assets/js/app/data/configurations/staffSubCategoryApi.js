import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/staff-sub-categories/etpl (list, get, create, update, remove) and GET .../staff-categories ([{ id, name }])
export const staffSubCategoryApi = createResourceApi(ENDPOINTS.STAFF_SUB_CATEGORY.BASE, {
  staffCategories: () => api.get(ENDPOINTS.STAFF_SUB_CATEGORY.STAFF_CATEGORIES),
});
