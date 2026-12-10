import { api } from '../core/httpClient.js';
import { ENDPOINTS } from '../core/endpoints.js';

export const menuApi = {
  central: () => api.get(ENDPOINTS.MENU.CENTRAL),
  institution: (institutionId, params) => api.get(ENDPOINTS.MENU.INSTITUTION(encodeURIComponent(institutionId)), { params }),
};
