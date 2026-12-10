import { popup } from './popup.js';

export const CONFLICT_STATUS = 409;           // "already exists" is shown as a warning, other errors as an error
const UNAUTHORIZED_STATUS = 401;

// Error popup of a failed call (the same rule on every page).
export function reportError(error) {
  if (error.status === UNAUTHORIZED_STATUS) return;        // the guard is already sending the user to login
  (error.status === CONFLICT_STATUS ? popup.warning : popup.error)(error.message);
}
