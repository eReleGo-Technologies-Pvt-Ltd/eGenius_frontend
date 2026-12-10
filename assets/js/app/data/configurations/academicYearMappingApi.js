import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

const OPTION_PAGE = { page: 0, size: 100 };      // Swagger: the academic years come as a page (size at most 100)

// Swagger: /v1/academic-year-mappings/etpl (list, get, create, update), the institute dropdown is in institutionOptionApi.js
// and GET /v1/academic-years/etpl (page of { id, name }) for the academic year dropdown.
// (deleted, restore and DELETE exist in the Swagger, but the Blade has none of them: the delete button is commented out there.)
export const academicYearMappingApi = createResourceApi(ENDPOINTS.ACADEMIC_YEAR_MAPPING.BASE, {
  academicYears: async () => ((await api.get(ENDPOINTS.ACADEMIC_YEAR.BASE, { params: OPTION_PAGE })) || {}).content || [],
});
