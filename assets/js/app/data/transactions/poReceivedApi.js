import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';
import { toJsonPartFormData } from '../multipartBody.js';

const BASE_PATH = ENDPOINTS.PO_RECEIVED.BASE;
const WITH_MESSAGE = { includeMessage: true };

// Swagger: /v1/po-received/etpl (only one PO: there is no list endpoint)
// - add POST: multipart, part 'data' = PoReceivedCreateRequest + optional file 'poAttachment' -> { id }; 409 DUPLICATE (same PO date)
// - get /{id} -> PoReceivedDetail (names, dates, values, product, poFor, modules, instalments, moduleOptions)
// - update PUT /{id}: multipart, part 'data' = PoReceivedUpdateRequest + optional file 'poAttachment' (no file keeps the saved one); 409 DUPLICATE, 404 NOT_FOUND
export const poReceivedApi = {
  create: (payload, files) => api.post(BASE_PATH, toJsonPartFormData(payload, files), WITH_MESSAGE),
  // GET /v1/module-tutorials/etpl/modules -> [{ id, name }]: the top-level institution modules of the Module dropdown (Laravel ModuleService getAllParents('institution'))
  moduleOptions: () => api.get(ENDPOINTS.TRANSACTION.PO_MODULE_OPTIONS),
  get: (id) => api.get(`${BASE_PATH}/${id}`),
  update: (id, payload, files) => api.put(`${BASE_PATH}/${id}`, toJsonPartFormData(payload, files), WITH_MESSAGE),
  // DELETE /{id} (soft delete with its instalments) -> { data, message }; 404 NOT_FOUND (missing or already deleted)
  remove: (id) => api.delete(`${BASE_PATH}/${id}`, WITH_MESSAGE),
};
