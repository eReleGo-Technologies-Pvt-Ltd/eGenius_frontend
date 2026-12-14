import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

const BASE_PATH = ENDPOINTS.PAYMENT_RECEIVED.BASE;
const WITH_MESSAGE = { includeMessage: true };

// Swagger: /v1/payments-received/etpl (only one payment: there is no list, add or delete endpoint)
// - get /{id} -> PaymentReceivedDetail; update PUT /{id} (JSON PaymentReceivedRequest); 409 DUPLICATE, 404 NOT_FOUND
export const paymentReceivedApi = {
  get: (id) => api.get(`${BASE_PATH}/${id}`),
  update: (id, payload) => api.put(`${BASE_PATH}/${id}`, payload, WITH_MESSAGE),
};
