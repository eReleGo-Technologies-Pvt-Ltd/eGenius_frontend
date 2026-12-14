import axios from '../../../vendor/axios/axios.min.js';
import { CONFIG } from './config.js';
import { tokenStore } from './tokenStore.js';
import { ApiError, toApiError } from './errors.js';
import { ENDPOINTS } from './endpoints.js';

export const SESSION_EXPIRED_EVENT = 'eg:session-expired';

// Every Java reply uses the envelope { success, message, data, errors } (see the Swagger ApiResponse* schemas),
// but the server leaves out empty fields (e.g. logout sends only success + message).
// Normalize to ALL four fields so no caller has to check whether a key exists.
export function normalizeEnvelope(body) {
  const isEnvelope = body !== null && typeof body === 'object' && !Array.isArray(body) && 'success' in body;
  if (!isEnvelope) return { success: true, message: null, data: body === undefined ? null : body, errors: null };
  return {
    success: body.success !== false,
    message: typeof body.message === 'string' ? body.message : null,
    data: body.data === undefined ? null : body.data,
    errors: body.errors === undefined ? null : body.errors,
  };
}

// Array params as repeated keys (key=a&key=b): how the Java server reads a List query parameter (OpenAPI form style, explode true).
// Opt-in per call (httpClient option repeatArrayParams); the default serializer below joins an array with commas.
export const repeatedArrayParamsSerializer = {
  serialize: (params) => {
    const query = new URLSearchParams();
    Object.keys(params || {}).forEach((key) => {
      const value = params[key];
      if (value === undefined || value === null) return;
      (Array.isArray(value) ? value : [value]).forEach((item) => query.append(key, item));
    });
    return query.toString();
  },
};

const baseOptions = {
  baseURL: CONFIG.API_BASE_URL + CONFIG.API_VERSION,
  timeout: CONFIG.REQUEST_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
  // a body that is not JSON (or is empty) counts as null, as before; a file download (responseType 'blob') keeps its Blob
  transformResponse: [(text) => {
    if (typeof Blob !== 'undefined' && text instanceof Blob) return text;
    if (typeof text !== 'string' || !text) return null;
    try { return JSON.parse(text); } catch { return null; }
  }],
  // null / undefined params are left out of the query string
  paramsSerializer: {
    serialize: (params) => {
      const query = new URLSearchParams();
      Object.keys(params || {}).forEach((key) => { if (params[key] !== undefined && params[key] !== null) query.append(key, params[key]); });
      return query.toString();
    },
  },
};

export const apiClient = axios.create(baseOptions);
// Bare instance (no interceptors) used only for the token refresh call. Exported so tests can fake its adapter.
export const refreshClient = axios.create(baseOptions);

// request step: attach the bearer token unless the call has skipAuth: true
apiClient.interceptors.request.use((config) => {
  if (!config.skipAuth) {
    const stored = tokenStore.get();
    // nothing stored at all: do not hit the network (the page guard is about to redirect)
    if (!stored || (!stored.accessToken && !stored.refreshToken)) {
      throw new ApiError({ status: 401, code: 'NO_SESSION', message: 'You are not signed in.' });
    }
    const authHeader = tokenStore.getAuthHeader();
    config.sentAuth = authHeader;   // what this call really sent, to spot a refresh done meanwhile by another call / tab
    if (authHeader) config.headers.set('Authorization', authHeader);
  }
  return config;
});

// Refresh tokens are single use, so only ONE refresh may run at a time: per tab (single-flight)
// and across tabs (Web Lock; without navigator.locks we just run without it).
const REFRESH_LOCK = 'egenius-token-refresh';
let refreshPromise = null;

// Resolves when the refresh in progress (if any) has settled; never rejects. Logout waits for it so it revokes the newest token.
export function waitForRefresh() {
  return refreshPromise ? refreshPromise.then(() => undefined, () => undefined) : Promise.resolve();
}

function withRefreshLock(task) {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : null;
  return locks && locks.request ? locks.request(REFRESH_LOCK, task) : task();
}

// A refresh failure that really ends the session is tagged so the interceptor clears tokens and fires the event.
function sessionEndedError(error) { error.sessionEnded = true; return error; }

// Best-effort server logout of one refresh token (fire and forget, no bearer needed).
export function revokeRefreshToken(refreshToken) {
  if (refreshToken) refreshClient.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken }).catch(() => {});
}

// Session is over: revoke the stashed admin token too, clear everything, show the sign-in dialog.
function expireSession() {
  revokeRefreshToken(tokenStore.getStashedRefreshToken());
  tokenStore.clear();
  window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
}

// Runs inside the lock. sentRefreshToken is the one this tab saw before it waited for the lock.
async function performRefresh(sentRefreshToken) {
  const current = tokenStore.get();
  if (!current) throw new ApiError({ status: 401, message: 'Signed out.' });                 // logged out meanwhile: no dialog
  if (current.refreshToken !== sentRefreshToken) return current;                              // another tab refreshed: use its tokens
  if (!current.refreshToken) throw sessionEndedError(new ApiError({ status: 401, message: 'No refresh token.' }));

  let tokens;
  try {
    const response = await refreshClient.post(ENDPOINTS.AUTH.REFRESH, { refreshToken: sentRefreshToken });
    tokens = normalizeEnvelope(response.data).data;
  } catch (error) {
    const status = error && error.response ? error.response.status : 0;
    const apiError = toApiError(error);
    if (status !== 400 && status !== 401) throw apiError;                                     // network / timeout / 5xx: keep the session
    const now = tokenStore.get();
    if (!now) throw new ApiError({ status: 401, message: 'Signed out.' });
    if (now.refreshToken !== sentRefreshToken) return now;                                    // rotated meanwhile: retry with it
    throw sessionEndedError(apiError);
  }
  if (!tokens || !tokens.accessToken) throw sessionEndedError(new ApiError({ status: 401, message: 'Refresh failed.' })); // shape UNVERIFIED

  const now = tokenStore.get();
  if (!now) throw new ApiError({ status: 401, message: 'Signed out.' });                      // cleared (logout) while refreshing: do not write
  if (now.refreshToken !== sentRefreshToken) return now;                                      // rotated meanwhile: do not overwrite
  tokenStore.update(tokens);
  return tokens;
}

function refreshTokens() {
  if (!refreshPromise) {
    const sentRefreshToken = tokenStore.getRefreshToken();
    refreshPromise = withRefreshLock(() => performRefresh(sentRefreshToken)).finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

// response step: on 401 refresh ONCE, retry the original call once, and always reject with an ApiError
// A failed file download (responseType 'blob') also arrives as a Blob: read its JSON error body so the server's message and code reach the user.
function readBlobText(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

async function readBlobErrorBody(error) {
  const response = error && error.response;
  if (!response || typeof Blob === 'undefined' || !(response.data instanceof Blob)) return;
  try { response.data = JSON.parse(await readBlobText(response.data)); } catch { response.data = null; }
}

apiClient.interceptors.response.use(undefined, async (error) => {
  if (error instanceof ApiError) throw error;   // e.g. NO_SESSION from the request step: no refresh, no event
  await readBlobErrorBody(error);
  const config = error && error.config;
  const status = error && error.response ? error.response.status : 0;
  if (status !== 401 || !config || config.skipAuth) throw toApiError(error);

  if (config.retried) {                          // still 401 after a refresh: the session is dead
    expireSession();
    throw toApiError(error);
  }
  const storedAuth = tokenStore.getAuthHeader();
  if (!storedAuth || storedAuth === config.sentAuth) {
    try {
      await refreshTokens();
    } catch (refreshError) {
      if (refreshError && refreshError.sessionEnded) {
        expireSession();
        throw toApiError(error);
      }
      throw refreshError;                        // signed out meanwhile, or network / 5xx: tokens stay as they are
    }
  }                                              // else: already refreshed elsewhere, just retry
  config.retried = true;
  return apiClient.request(config);
});
