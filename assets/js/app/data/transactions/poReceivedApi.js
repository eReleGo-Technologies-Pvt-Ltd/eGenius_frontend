import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';
import { toJsonPartFormData } from '../multipartBody.js';

const BASE_PATH = ENDPOINTS.PO_RECEIVED.BASE;
const WITH_MESSAGE = { includeMessage: true };

// Swagger: /v1/po-received/etpl (only one PO: there is no list, add or delete endpoint)
// - get /{id} -> PoReceivedDetail (names, dates, values, product, poFor, modules, instalments, moduleOptions)
// - update PUT /{id}: multipart, part 'data' = PoReceivedUpdateRequest + optional file 'poAttachment' (no file keeps the saved one); 409 DUPLICATE, 404 NOT_FOUND
export const poReceivedApi = {
  get: (id) => api.get(`${BASE_PATH}/${id}`),
  update: (id, payload, files) => api.put(`${BASE_PATH}/${id}`, toJsonPartFormData(payload, files), WITH_MESSAGE),
};
