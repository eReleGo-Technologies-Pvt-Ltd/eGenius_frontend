import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/email-templates/etpl (list, get, create, update, remove; deleted / restore / restore-all exist but the Blade has none).
// The module and role dropdowns are in templateOptionApi.js, the "Select Variables" dropdown in templateTokenApi.js.
export const emailTemplateApi = createResourceApi(ENDPOINTS.EMAIL_TEMPLATE.BASE);
