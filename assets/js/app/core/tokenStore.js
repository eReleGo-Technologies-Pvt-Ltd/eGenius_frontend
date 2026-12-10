import { CONFIG } from './config.js';
import { storage } from './storage.js';

const STORAGE_AREAS = ['sessionStorage', 'localStorage'];   // this tab's own session first, then the shared "Remember me" one

function findStoredTokens() {
  for (const area of STORAGE_AREAS) {
    const raw = storage.get(area, CONFIG.STORAGE_KEY);
    if (raw) { try { return { area, tokens: JSON.parse(raw) }; } catch { /* corrupt, ignore */ } }
  }
  return null;
}

function writeTokens(area, tokens, impersonatedBy) {
  return storage.set(area, CONFIG.STORAGE_KEY, JSON.stringify({
    accessToken: tokens.accessToken,
    tokenType: tokens.tokenType || 'Bearer',
    expiresAt: tokens.expiresAt || null,
    refreshToken: tokens.refreshToken || null,
    refreshExpiresAt: tokens.refreshExpiresAt || null,
    impersonatedBy: impersonatedBy || null,
  }));
}

// The only file that knows where tokens live.
// remember = true  -> localStorage (survives closing the browser)
// remember = false -> sessionStorage (NOTE: per tab - a new tab starts logged out)
export const tokenStore = {
  // keepOther: leave the other area's session alone (re-sign-in in a tab next to a remembered session)
  save(tokens, { remember = false, keepOther = false } = {}) {
    const area = remember ? 'localStorage' : 'sessionStorage';
    // remove only the OTHER area first: removing the key we are about to overwrite would look like a logout to other tabs
    if (!keepOther) STORAGE_AREAS.filter((other) => other !== area).forEach((other) => storage.remove(other, CONFIG.STORAGE_KEY));
    storage.remove('sessionStorage', CONFIG.USER_KEY);
    return writeTokens(area, tokens, tokens.impersonatedBy);
  },
  // after a refresh / switch: keep the area the tokens were found in and leave the other area alone.
  // impersonatedBy left out (undefined) keeps the stored value; pass null to clear it.
  update(tokens) {
    const found = findStoredTokens();
    const area = found ? found.area : 'sessionStorage';
    const impersonatedBy = tokens.impersonatedBy === undefined ? (found && found.tokens.impersonatedBy) : tokens.impersonatedBy;
    storage.remove('sessionStorage', CONFIG.USER_KEY);
    return writeTokens(area, tokens, impersonatedBy);
  },
  get() { const found = findStoredTokens(); return found ? found.tokens : null; },
  // 'sessionStorage', 'localStorage' or null: where this tab's tokens live
  storedArea() { const found = findStoredTokens(); return found ? found.area : null; },
  getAuthHeader() {
    const tokens = this.get();
    return tokens && tokens.accessToken ? `${tokens.tokenType || 'Bearer'} ${tokens.accessToken}` : null;
  },
  getRefreshToken() { const tokens = this.get(); return tokens ? tokens.refreshToken : null; },
  // a session exists if the access token is still valid OR a valid refresh token can renew it
  hasSession() {
    const tokens = this.get();
    if (!tokens || !tokens.accessToken) return false;
    const now = Date.now();
    const accessValid = !tokens.expiresAt || new Date(tokens.expiresAt).getTime() > now;
    const refreshValid = !!tokens.refreshToken && (!tokens.refreshExpiresAt || new Date(tokens.refreshExpiresAt).getTime() > now);
    return accessValid || refreshValid;
  },
  // "Login as institution": keep the admin's own tokens (this tab only) so "Return to admin" can bring them back.
  stashSession() {
    const tokens = this.get();
    return tokens ? storage.set('sessionStorage', CONFIG.ADMIN_STASH_KEY, JSON.stringify(tokens)) : false;
  },
  hasStashedSession() { return !!storage.get('sessionStorage', CONFIG.ADMIN_STASH_KEY); },
  getStashedRefreshToken() {
    const raw = storage.get('sessionStorage', CONFIG.ADMIN_STASH_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw).refreshToken || null; } catch { return null; }
  },
  clearStash() { storage.remove('sessionStorage', CONFIG.ADMIN_STASH_KEY); },
  restoreStashedSession() {
    const raw = storage.get('sessionStorage', CONFIG.ADMIN_STASH_KEY);
    if (!raw) return false;
    let tokens;
    try { tokens = JSON.parse(raw); } catch { return false; }
    storage.remove('sessionStorage', CONFIG.ADMIN_STASH_KEY);
    return this.update({ ...tokens, impersonatedBy: tokens.impersonatedBy || null });   // explicit null: back to the admin
  },
  // Tell the other tabs (storage event) that login / profile / institution / year changed. NOT for token refreshes.
  // Only a session in localStorage is shared with other tabs, so a sessionStorage tab writes nothing.
  markContextChanged() {
    if (this.storedArea() !== 'localStorage') return;
    const value = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    storage.set('localStorage', CONFIG.CONTEXT_KEY, value);
  },
  // Removes only this tab's session (the area it is stored in), so a remembered session in another area survives.
  clear() {
    const area = this.storedArea();
    (area ? [area] : STORAGE_AREAS).forEach((a) => storage.remove(a, CONFIG.STORAGE_KEY));
    STORAGE_AREAS.forEach((a) => storage.remove(a, CONFIG.USER_KEY));
    storage.remove('sessionStorage', CONFIG.ADMIN_STASH_KEY);
  },
};
