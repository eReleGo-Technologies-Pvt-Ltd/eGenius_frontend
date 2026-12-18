import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';
import { toJsonPartFormData } from '../multipartBody.js';

const BASE_PATH = ENDPOINTS.INSTITUTE.BASE;
const WITH_MESSAGE = { includeMessage: true };

// Swagger: /v1/institutes/etpl
// - get /{id} -> InstitutionDetail (contacts, modules, courses, invoice)
// - create / update: multipart, part 'data' = InstitutionRequest + optional 'logo', 'favIcon', 'poAttachment', 'gstAttachment', 'panAttachment',
//   'registrationCertificate', 'cancelledCheque' (a file not sent keeps the saved one); create returns the id
// - renewal POST /{id}/renewal (InvoiceInput). deleted / restore / restore-all exist but the Laravel app has no screen for them.
export const instituteApi = {
  list: (params) => api.get(BASE_PATH, { params }),            // ?page=&size=&sort=&search=&organizationId= -> page of InstitutionRow { id, organizationId, name, ... }
  get: (id) => api.get(`${BASE_PATH}/${id}`),
  create: (payload, files) => api.post(BASE_PATH, toJsonPartFormData(payload, files), WITH_MESSAGE),
  update: (id, payload, files) => api.put(`${BASE_PATH}/${id}`, toJsonPartFormData(payload, files), WITH_MESSAGE),
  renewal: (id, invoice) => api.post(ENDPOINTS.INSTITUTE.RENEWAL(id), invoice, WITH_MESSAGE),
  toggleStatus: (id) => api.post(ENDPOINTS.INSTITUTE.TOGGLE_STATUS(id), undefined, WITH_MESSAGE),   // data: the new status
};
