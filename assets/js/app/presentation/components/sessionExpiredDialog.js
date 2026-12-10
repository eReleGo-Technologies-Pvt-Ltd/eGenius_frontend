import { CONFIG } from '../../core/config.js';
import { setBusy } from '../../core/formUtils.js';
import { authService } from '../../business/auth/authService.js';
import { createElement, h } from './dom.js';

// Shown when the refresh token no longer works. The page underneath is NOT reloaded, so half-filled forms keep their data.
// After a successful sign-in the dialog closes and the user presses the button again (the failed request is not repeated).
let dialogElement = null;

function buildDialog() {
  const message = createElement('div', 'alert alert-danger', '');
  message.hidden = true;
  message.setAttribute('role', 'alert');
  const username = h('input', 'form-control', { type: 'text', name: 'username', id: 'expiredUsername', placeholder: 'Username or email', 'aria-label': 'Username or email', autocomplete: 'username', required: true });
  const password = h('input', 'form-control', { type: 'password', name: 'password', id: 'expiredPassword', placeholder: 'Password', 'aria-label': 'Password', autocomplete: 'current-password', required: true });
  const submit = h('button', 'btn btn-dark', { type: 'submit' }, 'Sign in');
  const cancel = h('button', 'btn btn-outline-secondary', { type: 'button' }, 'Go to sign in page');
  const form = h('form', 'session-expired-form', { novalidate: true },
    h('div', 'mb-3', {}, username), h('div', 'mb-3', {}, password), message,
    h('div', 'd-flex gap-2 justify-content-end', {}, cancel, submit));
  const dialog = h('dialog', 'session-expired-dialog', { 'aria-labelledby': 'expiredTitle' },
    h('h5', '', { id: 'expiredTitle' }, 'Your session has expired'),
    h('p', 'text-sm text-muted', {}, 'Sign in again to continue. Everything on this page is kept.'),
    form);

  dialog.addEventListener('cancel', (event) => event.preventDefault());       // Esc must not dismiss it: the session is gone
  cancel.addEventListener('click', () => window.location.assign(CONFIG.PAGES.LOGIN));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    message.hidden = true;
    setBusy(submit, true, 'Signing in...');
    try {
      await authService.reauthenticate({ username: username.value.trim(), password: password.value });
      dialog.close();
      password.value = '';
    } catch (error) {
      message.textContent = error.message;
      message.hidden = false;
      password.value = '';
      password.focus();
    } finally {
      setBusy(submit, false);
    }
  });
  return dialog;
}

export function showSessionExpiredDialog() {
  if (typeof HTMLDialogElement === 'undefined') { window.location.replace(CONFIG.PAGES.LOGIN); return; }
  if (!dialogElement) { dialogElement = buildDialog(); document.body.appendChild(dialogElement); }
  if (!dialogElement.open) dialogElement.showModal();                          // parallel 401s open it only once
}
