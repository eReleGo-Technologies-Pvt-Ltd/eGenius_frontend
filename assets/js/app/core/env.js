// The ONLY place for per-environment settings. To switch environment, change ACTIVE_ENV below.
// Runtime override without editing code (put it before the module <script> tags):
//   <script>window.APP_CONFIG = { ENV: 'local' }</script>              -> pick another environment
//   <script>window.APP_CONFIG = { API_BASE_URL: 'https://...' }</script> -> use an explicit base URL

export const ENVIRONMENTS = Object.freeze({
  local: Object.freeze({
    API_BASE_URL: 'http://localhost:8080/api',   // TODO: confirm the local Java backend port
  }),
  qa: Object.freeze({
    API_BASE_URL: 'https://qa-backend.egenius.in/api',
  }),
  production: Object.freeze({
    API_BASE_URL: '',                             // TODO: set the production backend URL
  }),
});

export const ACTIVE_ENV = 'qa';

const runtime = window.APP_CONFIG || {};
const envName = runtime.ENV || ACTIVE_ENV;
const selected = ENVIRONMENTS[envName];
if (!selected) {
  throw new Error(`Unknown environment "${envName}". Use one of: ${Object.keys(ENVIRONMENTS).join(', ')}.`);
}

const apiBaseUrl = String(runtime.API_BASE_URL || selected.API_BASE_URL).replace(/\/+$/, '');
if (!apiBaseUrl) {
  throw new Error(`API_BASE_URL is not set for environment "${envName}" (see assets/js/app/core/env.js).`);
}

export const ENV = Object.freeze({
  NAME: envName,
  API_BASE_URL: apiBaseUrl,
});
