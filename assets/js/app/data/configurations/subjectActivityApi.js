import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/subject-activities/etpl ({subjectId} is the id of the subject: list, get, create, update, remove = all its activities),
// GET .../subjects (paged subject search) and DELETE .../activities/{activityId} (one activity).
export const subjectActivityApi = createResourceApi(ENDPOINTS.SUBJECT_ACTIVITY.BASE, {
  subjects: (params) => api.get(ENDPOINTS.SUBJECT_ACTIVITY.SUBJECTS, { params }),
  removeActivity: (activityId) => api.delete(ENDPOINTS.SUBJECT_ACTIVITY.ACTIVITY(activityId), { includeMessage: true }),
});
