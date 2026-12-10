export class ApiError extends Error {
  constructor({ message, status = 0, code = null, errors = null, network = false } = {}) {
    super(message || 'Something went wrong. Please try again.');
    this.name = 'ApiError';
    this.status = status;
    this.code = code;       // e.g. INVALID_CREDENTIALS, UNKNOWN_HOST, TENANT_FORBIDDEN
    this.errors = errors;
    this.network = network; // true when there was no HTTP response (offline / CORS / timeout)
  }
}

// Java's {success, message, errors} -> one user-facing sentence (single copy for the whole app)
export function messageFor(status, body) {
  const message = body && typeof body.message === 'string' ? body.message : '';
  const fieldErrors = body && body.errors;

  if (status === 400 && fieldErrors && typeof fieldErrors === 'object') {
    const parts = Object.keys(fieldErrors).filter((field) => field !== 'code').map((field) => `${field} ${fieldErrors[field]}`);
    if (parts.length) return message ? `${message}: ${parts.join(', ')}` : parts.join(', ');
  }
  if (status === 401) return message || 'Invalid username or password.';
  if (status === 403) return message || 'You are not allowed to do this.';
  if (status === 404) return message || 'Not found.';
  if (status === 423) return message || 'Your account is locked. Please try again later or reset your password.';   // TODO(UNVERIFIED): confirm the lock status / error code with the Java team
  if (status === 429) return message || 'Too many attempts. Please wait a moment and try again.';
  if (status >= 500) return 'The server had a problem. Please try again later.';
  return message || `Request failed (HTTP ${status}).`;
}

export function toApiError(error) {
  if (error instanceof ApiError) return error;
  if (error && error.response) {
    const { status, data } = error.response;
    return new ApiError({
      status,
      message: messageFor(status, data),
      code: data && data.errors && data.errors.code ? data.errors.code : null,
      errors: data && data.errors ? data.errors : null,
    });
  }
  if (error && error.code === 'ECONNABORTED') {
    return new ApiError({ message: 'The server took too long to respond. Please try again.', network: true });
  }
  return new ApiError({
    message: 'Cannot reach the server. If you are on a local address, the server may not allow this origin yet (CORS).',
    network: true,
  });
}
