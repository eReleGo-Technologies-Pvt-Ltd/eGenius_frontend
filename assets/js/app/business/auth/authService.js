import { CONFIG } from '../../core/config.js';
import { ApiError } from '../../core/errors.js';
import { tokenStore } from '../../core/tokenStore.js';
import { waitForRefresh } from '../../core/httpClient.js';
import { storage } from '../../core/storage.js';
import { authApi } from '../../data/auth/authApi.js';

const RESET_GUARDS = ['central', 'tools'];            // Swagger ForgotRequest.guard
const MAX_EMAIL_LENGTH = 191;                         // Swagger ForgotRequest.email
const MAX_PASSWORD_LENGTH = 255;                      // Swagger ResetRequest.password
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const authService = {
  validateLogin({ username, password }) {
    if (!username || !password) return 'Please enter your username and password.';
    return null;
  },

  async login({ username, password, remember }) {
    const problem = this.validateLogin({ username, password });
    if (problem) throw new ApiError({ message: problem, code: 'VALIDATION' });

    const tokens = await authApi.login({ username, password });
    if (!tokens || !tokens.accessToken) throw new ApiError({ message: 'Login response did not contain a token.' });
    tokenStore.clearStash();   // a fresh login ends any "login as institution" this tab had (not done in save(): impersonation saves too)
    if (!tokenStore.save(tokens, { remember })) {
      throw new ApiError({ message: 'Login worked, but the browser blocked storing the session.' });
    }
    tokenStore.markContextChanged();
    return { redirectTo: CONFIG.PAGES.HOME };
  },

  // Sign in again on the page the user is already on (session-expired dialog). Same call as login, no redirect.
  async reauthenticate({ username, password }) {
    const problem = this.validateLogin({ username, password });
    if (problem) throw new ApiError({ message: problem, code: 'VALIDATION' });
    const tokens = await authApi.login({ username, password });
    if (!tokens || !tokens.accessToken) throw new ApiError({ message: 'Login response did not contain a token.' });
    tokenStore.clearStash();
    if (!tokenStore.save(tokens, { remember: false, keepOther: true })) {
      throw new ApiError({ message: 'Login worked, but the browser blocked storing the session.' });
    }
    tokenStore.markContextChanged();
  },

  // Forgot password: Swagger allows the guards "central" and "tools"; the answer is the same for unknown emails.
  async forgotPassword({ email, guard }) {
    const trimmedEmail = String(email || '').trim();
    if (!trimmedEmail) throw new ApiError({ message: 'Please enter your email address.', code: 'VALIDATION' });
    if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > MAX_EMAIL_LENGTH) {
      throw new ApiError({ message: 'Please enter a valid email address.', code: 'VALIDATION' });
    }
    if (!RESET_GUARDS.includes(guard)) throw new ApiError({ message: 'Please choose the account type.', code: 'VALIDATION' });
    const result = await authApi.forgotPassword({ email: trimmedEmail, guard });
    return result.message || 'If the email is registered, a password reset link has been sent.';
  },

  // Reset password with the token from the e-mailed link. The server ends every session of the account.
  async resetPassword({ token, password, confirmation }) {
    if (!token) throw new ApiError({ message: 'This reset link is not valid. Please request a new one.', code: 'VALIDATION' });
    if (!password) throw new ApiError({ message: 'Please enter a new password.', code: 'VALIDATION' });
    if (password.length > MAX_PASSWORD_LENGTH) throw new ApiError({ message: `Password can have at most ${MAX_PASSWORD_LENGTH} characters.`, code: 'VALIDATION' });
    if (password !== confirmation) throw new ApiError({ message: 'The two passwords do not match.', code: 'VALIDATION' });
    const result = await authApi.resetPassword({ token, password });
    tokenStore.clear();
    return result.message || 'Your password has been reset. Please sign in.';
  },

  // Institutes, academic years and profiles the user may switch to (from whoami), plus what is selected now.
  async getSwitchOptions() {
    const currentUser = await this.getCurrentUser();
    return {
      institutions: currentUser.allowedInstitutions || [],
      academicYears: currentUser.academicYears || [],
      selectedInstitutionId: currentUser.institution ? currentUser.institution.id : null,
      selectedYearId: currentUser.academicYear ? currentUser.academicYear.id : null,
      profileId: currentUser.profile ? currentUser.profile.id : null,
    };
  },

  // New tokens for another institute / academic year (same profile). The caller reloads the page afterwards.
  async switchContext({ profileId, institutionId, yearId }) {
    if (!profileId) throw new ApiError({ message: 'No profile is selected for this login.', code: 'VALIDATION' });
    const tokens = await authApi.switchProfile({ profileId, institutionId, yearId });
    if (!tokens || !tokens.accessToken) throw new ApiError({ message: 'Switch response did not contain a token.' });
    if (!tokenStore.update(tokens)) throw new ApiError({ message: 'The browser blocked storing the session.' });
    tokenStore.markContextChanged();
  },

  // Central admin: sign in as the super admin of an institution. The admin's own tokens are kept for "Return to admin".
  async loginAsInstitution(institutionId) {
    if (!institutionId) throw new ApiError({ message: 'Please choose an institution.', code: 'VALIDATION' });
    const adminTokens = tokenStore.get();
    const tokens = await authApi.impersonate(institutionId);
    if (!tokens || !tokens.accessToken) throw new ApiError({ message: 'Login response did not contain a token.' });
    if (adminTokens && !adminTokens.impersonatedBy) tokenStore.stashSession();   // never overwrite the admin copy with an impersonation copy
    if (!tokenStore.update(tokens)) throw new ApiError({ message: 'The browser blocked storing the session.' });
    tokenStore.markContextChanged();
    return { redirectTo: CONFIG.PAGES.HOME };
  },

  isImpersonating() {
    const tokens = tokenStore.get();
    return !!(tokens && tokens.impersonatedBy);
  },
  canReturnToAdmin() { return tokenStore.hasStashedSession(); },

  // Back to the admin's own session. When the stash is gone (other tab / cleared storage) the user must sign in again.
  async returnToAdmin() {
    if (!tokenStore.restoreStashedSession()) return this.logout();
    tokenStore.markContextChanged();
    return CONFIG.PAGES.HOME;
  },

  // Always ends locally, even when the server call fails.
  // Waits for a running refresh first, so the NEWEST refresh token is revoked; also revokes a stashed admin token.
  async logout() {
    await waitForRefresh();
    const tokensToRevoke = [tokenStore.getRefreshToken(), tokenStore.getStashedRefreshToken()].filter(Boolean);
    await Promise.allSettled(tokensToRevoke.map((refreshToken) => authApi.logout(refreshToken)));   // tokens may already be invalid
    tokenStore.clear();
    return CONFIG.PAGES.LOGIN;
  },

  isAuthenticated() { return tokenStore.hasSession(); },

  // whoami is cached per tab to avoid calling it from every component
  async getCurrentUser({ refresh = false } = {}) {
    if (!refresh) {
      const cached = storage.get('sessionStorage', CONFIG.USER_KEY);
      if (cached) { try { return JSON.parse(cached); } catch { /* ignore */ } }
    }
    const currentUser = await authApi.whoami();
    storage.set('sessionStorage', CONFIG.USER_KEY, JSON.stringify(currentUser));
    return currentUser;
  },
};
