import { apiClient, normalizeEnvelope, repeatedArrayParamsSerializer, SESSION_EXPIRED_EVENT, waitForRefresh, revokeRefreshToken } from './axiosClient.js';
import { ApiError, toApiError } from './errors.js';

export { normalizeEnvelope, SESSION_EXPIRED_EVENT, waitForRefresh, revokeRefreshToken };

// The only HTTP functions the data layer may use. Returns the envelope's `data` (null when empty), throws ApiError.
// With includeMessage the result is { data, message } instead, for write calls whose success text comes from the server.
// With repeatArrayParams an array param is sent as repeated keys (institutionIds=a&institutionIds=b) instead of one comma-joined value.
// With responseType 'blob' (file downloads) the body is not an envelope: the Blob is returned as it is.
const FILE_RESPONSE_TYPE = 'blob';
async function call(method, path, { data, params, skipAuth = false, includeMessage = false, responseType, repeatArrayParams = false } = {}) {
  try {
    const response = await apiClient.request({ method, url: path, data, params, skipAuth, ...(responseType ? { responseType } : {}), ...(repeatArrayParams ? { paramsSerializer: repeatedArrayParamsSerializer } : {}) });
    if (responseType === FILE_RESPONSE_TYPE) return response.data;
    const envelope = normalizeEnvelope(response.data);
    if (!envelope.success) {
      throw new ApiError({ status: 200, message: envelope.message, errors: envelope.errors,
        code: envelope.errors && envelope.errors.code ? envelope.errors.code : null });
    }
    return includeMessage ? { data: envelope.data, message: envelope.message } : envelope.data;
  } catch (error) {
    throw toApiError(error);
  }
}

export const api = {
  get: (path, options) => call('get', path, options),
  post: (path, data, options) => call('post', path, { ...options, data }),
  put: (path, data, options) => call('put', path, { ...options, data }),
  patch: (path, data, options) => call('patch', path, { ...options, data }),
  delete: (path, options) => call('delete', path, options),
};
