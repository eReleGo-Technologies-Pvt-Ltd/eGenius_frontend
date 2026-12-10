import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/academic-years/etpl (list, get, create, update, remove)
export const academicYearApi = createResourceApi(ENDPOINTS.ACADEMIC_YEAR.BASE);
