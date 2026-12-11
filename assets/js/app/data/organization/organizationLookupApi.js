import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

const WITH_MESSAGE = { includeMessage: true };

// Lookups and row deletes of the organization / institution add and edit pages.
// Swagger: GET /v1/pincodes/{pincode} -> [{ postOffice, city, taluk, district, state, pincode }];
// GET /v1/course-masters/etpl/boards -> [{ id, label }]; /institution-types ?boardId, /courses ?boardId&institutionTypeId, /streams ?boardId&institutionTypeId&courseId,
// /combinations ?boardId&institutionTypeId&courseId&streamId -> [{ id, label }];
// GET /v1/public/etpl/business-associates ?institutionId -> [{ employeeId, employeeName }] (the institute's current business associate);
// POST /v1/dynamic-urls/etpl/check and /generate; DELETE /v1/organization-managements/etpl/{id}, /v1/institution-pocs/etpl/{id}, /v1/institution-courses/etpl/{id}.
export const organizationLookupApi = {
  pincodeAddresses: (pincode) => api.get(ENDPOINTS.PINCODE.BY_CODE(pincode)),
  boards: () => api.get(ENDPOINTS.COURSE_MASTER.BOARDS),
  institutionTypes: (params) => api.get(ENDPOINTS.COURSE_MASTER.INSTITUTION_TYPES, { params }),
  courses: (params) => api.get(ENDPOINTS.COURSE_MASTER.COURSES, { params }),
  streams: (params) => api.get(ENDPOINTS.COURSE_MASTER.STREAMS, { params }),
  combinations: (params) => api.get(ENDPOINTS.COURSE_MASTER.COMBINATIONS, { params }),
  // Public endpoint ("No authentication", like Laravel's GET /etpl/employee-details): called without the bearer token, so a 401 from it
  // never starts the token refresh / "session expired" dialog (QA answered 401 to it with the admin's token).
  businessAssociates: (institutionId) => api.get(ENDPOINTS.BUSINESS_ASSOCIATE.OF_INSTITUTE, { params: { institutionId }, skipAuth: true }),
  checkDynamicUrl: (body) => api.post(ENDPOINTS.DYNAMIC_URL.CHECK, body, WITH_MESSAGE),        // read DynamicUrl request schema before use
  generateDynamicUrl: (body) => api.post(ENDPOINTS.DYNAMIC_URL.GENERATE, body, WITH_MESSAGE),
  removeManagement: (id) => api.delete(`${ENDPOINTS.ORGANIZATION_MANAGEMENT.BASE}/${id}`, WITH_MESSAGE),
  removePoc: (id) => api.delete(`${ENDPOINTS.INSTITUTION_POC.BASE}/${id}`, WITH_MESSAGE),
  removeCourse: (id) => api.delete(`${ENDPOINTS.INSTITUTION_COURSE.BASE}/${id}`, WITH_MESSAGE),
};
