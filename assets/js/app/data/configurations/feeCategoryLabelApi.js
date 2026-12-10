import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/fee-category-labels/etpl (list, get, create, update, remove)
export const feeCategoryLabelApi = createResourceApi(ENDPOINTS.FEE_CATEGORY_LABEL.BASE);
