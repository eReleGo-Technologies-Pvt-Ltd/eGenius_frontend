import { CONFIG } from '../../core/config.js';
import { SESSION_EXPIRED_EVENT, revokeRefreshToken } from '../../core/httpClient.js';
import { tokenStore } from '../../core/tokenStore.js';
import { storage } from '../../core/storage.js';
import { authService } from '../../business/auth/authService.js';
import { showSessionExpiredDialog } from '../components/sessionExpiredDialog.js';

const page = window.location.pathname.split('/').pop();
const isPublic = CONFIG.PUBLIC_PAGES.includes(page);

function leaveToLogin() {
  document.documentElement.style.visibility = 'hidden';   // no flash of protected content before the redirect
  window.location.replace(CONFIG.PAGES.LOGIN);
}

if (!isPublic && !authService.isAuthenticated()) leaveToLogin();

if (!isPublic) {
  // Refresh failed: ask for the password again on this page, so forms keep what the user typed.
  window.addEventListener(SESSION_EXPIRED_EVENT, showSessionExpiredDialog);

  // Logout (or expiry) in another tab: the stored session is removed, so this tab leaves too.
  // The "storage" event only fires in OTHER tabs and only for localStorage ("Remember me"); a session kept in
  // sessionStorage belongs to its own tab by design.
  window.addEventListener('storage', (event) => {
    // a token refresh rewrites the key, so only leave when no session is left at all (a tab with its own sessionStorage session stays)
    if (event.key === CONFIG.STORAGE_KEY && event.newValue === null && !tokenStore.get()) {
      revokeRefreshToken(tokenStore.getStashedRefreshToken());   // admin stash of this tab, before it is wiped
      tokenStore.clear();   // also drops this tab's cached user and admin stash
      leaveToLogin();
      return;
    }
    // login / profile / institution / year changed in another tab: a tab on the shared session must show the new context
    if (event.key === CONFIG.CONTEXT_KEY && event.newValue !== null && tokenStore.storedArea() === 'localStorage') {
      storage.remove('sessionStorage', CONFIG.USER_KEY);
      window.location.reload();
    }
  });
}
