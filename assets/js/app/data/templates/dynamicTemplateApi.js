import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/dynamic-templates/etpl (list, get, create, update, remove; deleted / restore / restore-all exist but the Blade has none).
// The category and subcategory dropdowns are in templateOptionApi.js.
export const dynamicTemplateApi = createResourceApi(ENDPOINTS.DYNAMIC_TEMPLATE.BASE);
