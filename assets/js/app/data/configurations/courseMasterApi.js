import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/course-masters/etpl (list, create { rows: [...] } -> { inserted, existing }, DELETE /{id}).
// The Blade has no edit (its edit button is commented out) and free-text inputs, so the lookup endpoints (combinations, courses, streams,
// institution-types, details) are not used.
export const courseMasterApi = createResourceApi(ENDPOINTS.COURSE_MASTER.BASE);
