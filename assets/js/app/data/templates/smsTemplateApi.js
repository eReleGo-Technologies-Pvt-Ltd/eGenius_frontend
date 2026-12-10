import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/sms-templates/etpl (list, get, create, update, remove; deleted / restore / restore-all exist but the Blade has none),
// GET /v1/options/etpl/sender-ids ([{ senderId, entityId }]); the institute dropdown is in institutionOptionApi.js.
// The module dropdown is in templateOptionApi.js and the "Select Variables" dropdown in templateTokenApi.js (shared with the email and dynamic templates).
export const smsTemplateApi = createResourceApi(ENDPOINTS.SMS_TEMPLATE.BASE, {
  senderIds: () => api.get(ENDPOINTS.SMS_TEMPLATE.SENDER_IDS),
});
