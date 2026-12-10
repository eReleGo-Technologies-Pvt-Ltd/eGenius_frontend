import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';
import { templateOptionApi } from '../templateOptionApi.js';

// Swagger: /v1/template-subcategories/etpl (list, get, create { rows: [...] }, update, remove; deleted / restore / restore-all exist but the Blade has none)
// and GET /v1/options/etpl/template-categories ([{ id, label, name }]) for the category dropdown (templateOptionApi.js).
export const templateSubcategoryApi = createResourceApi(ENDPOINTS.TEMPLATE_SUBCATEGORY.BASE, {
  categories: templateOptionApi.categories,
});
