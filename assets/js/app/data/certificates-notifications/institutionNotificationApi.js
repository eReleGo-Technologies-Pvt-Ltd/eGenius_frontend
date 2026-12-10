import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

const BASE_PATH = ENDPOINTS.INSTITUTION_NOTIFICATION.BASE;
const ATTACHMENT_FIELD = 'attachments';       // Swagger: the files of the multipart body

// Swagger: POST is multipart/form-data: the fields of CreateNotificationRequest (a list is sent as repeated fields) plus up to 10 files in `attachments`.
// body: { title, description, institutionIds: [], moduleIds: [], roleIds: [], readRecipient, accessForLike, accessForUnlike, accessForComments, commentRoleIds: [], attachments: [File] }
function toFormData({ attachments = [], ...fields }) {
  const formData = new FormData();
  Object.entries(fields).forEach(([name, value]) => {
    if (value === undefined || value === null) return;
    (Array.isArray(value) ? value : [value]).forEach((item) => formData.append(name, String(item)));
  });
  attachments.forEach((file) => formData.append(ATTACHMENT_FIELD, file));
  return formData;
}

// Swagger: /v1/institution-notifications/etpl (list with ?deleted=true for the deleted records, get, create, remove; there is no update and no restore).
// GET /{id}/institutions?type=VIEWED|LIKED|UNLIKED|COMMENTED|UNVIEWED exists, but the pages that use it are not built yet.
export const institutionNotificationApi = createResourceApi(BASE_PATH, {
  create: (body) => api.post(BASE_PATH, toFormData(body), { includeMessage: true }),
  listDeleted: (params) => api.get(BASE_PATH, { params: { ...params, deleted: true } }),
});
