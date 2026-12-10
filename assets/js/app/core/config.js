// The ONLY place for page names and storage keys.
// Backend URL / environment: core/env.js. API paths: core/endpoints.js.
import { ENV } from './env.js';

// Project root (this file lives in assets/js/app/core/), so page links work from any folder depth.
const PROJECT_ROOT = new URL('../../../../', import.meta.url);
export const pageUrl = (path) => new URL(path, PROJECT_ROOT).href;

export const CONFIG = Object.freeze({
  ENV_NAME: ENV.NAME,
  API_BASE_URL: ENV.API_BASE_URL,
  API_VERSION: '/v1',
  REQUEST_TIMEOUT_MS: 20000,

  PAGES: {
    LOGIN: pageUrl('pages/login.html'),
    FORGOT_PASSWORD: pageUrl('pages/forgot-password.html'),
    RESET_PASSWORD: pageUrl('pages/reset-password.html'),
    HOME: pageUrl('pages/dashboard.html'),
    INDEX: pageUrl('index.html'),
  },
  PUBLIC_PAGES: ['login.html', 'forgot-password.html', 'reset-password.html', 'index.html', ''],   // '' = "/" (directory index)

  STORAGE_KEY: 'egenius.auth',   // same key the old login.js used, so existing tokens keep working
  USER_KEY: 'egenius.user',
  CONTEXT_KEY: 'egenius.ctx',    // random value written on login / profile / institution / year switch so other tabs reload
  // Where the sidebar comes from: 'api' = GET /menu/central or /institutions/{id}/menu (the role's menu permissions), 'static' = the fixed Laravel sidebar (business/staticMenu.js).
  MENU_SOURCE: 'static',

  ADMIN_STASH_KEY: 'egenius.admin',   // admin tokens kept while "login as institution" is active (sessionStorage)
});
