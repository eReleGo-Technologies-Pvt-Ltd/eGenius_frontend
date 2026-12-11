import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';
import { toJsonPartFormData } from '../multipartBody.js';

const BASE_PATH = ENDPOINTS.ORGANIZATION.BASE;
const WITH_MESSAGE = { includeMessage: true };
const BULK_UPDATE_FILE_FIELD = 'file';    // Swagger: form field of the bulk update upload

// Swagger: /v1/organizations/etpl
// - list ?view=ALL|ALL_ORGANIZATIONS|ALL_INSTITUTIONS|ACTIVE_INSTITUTIONS|INACTIVE_INSTITUTIONS&search=&page=&size= -> page of OrganizationListRow
// - get /{id} -> OrganizationDetail; create / update: multipart, part 'data' = OrganizationRequest + file parts
//   ('logo' required on create, 'poAttachment', 'gstAttachment', 'panAttachment', 'registrationCertificate', 'cancelledCheque', 'loginPageAttachment', 'dashboardPageAttachment')
// - counts, search ?term= (2+ characters), designations ?term=, /{id}/address, bulk-update (upload 'file') and bulk-update/sample (Excel download)
export const organizationApi = {
  list: (params) => api.get(BASE_PATH, { params }),
  get: (id) => api.get(`${BASE_PATH}/${id}`),
  create: (payload, files) => api.post(BASE_PATH, toJsonPartFormData(payload, files), WITH_MESSAGE),
  update: (id, payload, files) => api.put(`${BASE_PATH}/${id}`, toJsonPartFormData(payload, files), WITH_MESSAGE),
  counts: () => api.get(ENDPOINTS.ORGANIZATION.COUNTS),
  search: (term) => api.get(ENDPOINTS.ORGANIZATION.SEARCH, { params: { term } }),
  designations: (term) => api.get(ENDPOINTS.ORGANIZATION.DESIGNATIONS, { params: { term } }),
  address: (id) => api.get(ENDPOINTS.ORGANIZATION.ADDRESS(id)),
  bulkUpdate(file) {
    const formData = new FormData();
    formData.append(BULK_UPDATE_FILE_FIELD, file);
    return api.post(ENDPOINTS.ORGANIZATION.BULK_UPDATE, formData, WITH_MESSAGE);   // { data: { updated, errors: [] }, message }
  },
  bulkUpdateSample: () => api.get(ENDPOINTS.ORGANIZATION.BULK_UPDATE_SAMPLE, { responseType: 'blob' }),   // Blob (organization_poc_ba_sample.xlsx)
};
