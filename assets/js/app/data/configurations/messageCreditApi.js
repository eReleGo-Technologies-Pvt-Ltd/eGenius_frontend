import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/message-credit-details/etpl (list of institutes with their credits left, POST = add credits to an institute) and
// GET /{institutionId} (one institute's credits and top-up history; no page of the Blade can be built from it, see the README).
export const messageCreditApi = createResourceApi(ENDPOINTS.MESSAGE_CREDIT.BASE, {
  credits: (institutionId, params) => api.get(ENDPOINTS.MESSAGE_CREDIT.CREDITS(institutionId), { params }),     // { institutionName, availableCredits, history: page of top-ups }
});
