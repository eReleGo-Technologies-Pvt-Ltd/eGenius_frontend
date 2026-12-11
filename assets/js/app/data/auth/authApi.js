import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger "Auth" tag. Token refresh lives in core/httpClient.js (single-flight, used on every 401).
export const authApi = {
  login: ({ username, password, profileId }) =>
    api.post(ENDPOINTS.AUTH.LOGIN, { username, password, ...(profileId ? { profileId } : {}) }, { skipAuth: true }),
  // Swagger: logout needs no bearer token (it ends the session of the refresh token in the body).
  logout: (refreshToken) => api.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken }, { skipAuth: true }),
  whoami: (params) => api.get(ENDPOINTS.AUTH.WHOAMI, { params }),
  // Swagger: new tokens for another profile / institution / academic year of the same login.
  switchProfile: ({ profileId, institutionId, yearId }) =>
    api.post(ENDPOINTS.AUTH.SWITCH, { profileId, ...(institutionId ? { institutionId } : {}), ...(yearId ? { yearId } : {}) }),
  // Swagger: central admin only; returns tokens of the institution's super admin (impersonatedBy is set).
  impersonate: (institutionId) => api.post(ENDPOINTS.AUTH.IMPERSONATE, { institutionId }),
  // Swagger: same checks as impersonate, but returns a one-time code { code, redirectUrl, host, expiresAt } for the institution's own domain (J19).
  impersonateHandoff: (institutionId) => api.post(ENDPOINTS.AUTH.IMPERSONATE_HANDOFF, { institutionId }),
  // Swagger: always answers the same, registered or not. guard = "central" | "tools".
  forgotPassword: ({ email, guard }) => api.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email, guard }, { skipAuth: true, includeMessage: true }),
  // Swagger: sets a new password with the token from the reset link and ends every session of the account.
  resetPassword: ({ token, password }) => api.post(ENDPOINTS.AUTH.RESET_PASSWORD, { token, password }, { skipAuth: true, includeMessage: true }),
};
