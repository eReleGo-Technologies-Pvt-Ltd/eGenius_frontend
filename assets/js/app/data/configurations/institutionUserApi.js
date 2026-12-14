import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: GET /v1/institution-users/etpl (paged list: page, size, sort createdAt | name | staffUid, search -> InstitutionUserRow) and
// POST /v1/institution-users/etpl (InstitutionUserRequest -> data: string, the server message in `message`). The page has no edit / view / delete
// (the Blade's Action column is a static badge), so the GET / PUT / DELETE /{id} endpoints are not used.
// GET .../organizations and .../genders -> [{ id, name }]; GET .../institutes?organizationId= -> [{ id, name }] (active institutes).
export const institutionUserApi = createResourceApi(ENDPOINTS.INSTITUTION_USER.BASE, {
  organizationOptions: () => api.get(ENDPOINTS.INSTITUTION_USER.ORGANIZATIONS),
  instituteOptions: (organizationId) => api.get(ENDPOINTS.INSTITUTION_USER.INSTITUTES, { params: { organizationId } }),
  genderOptions: () => api.get(ENDPOINTS.INSTITUTION_USER.GENDERS),
});
