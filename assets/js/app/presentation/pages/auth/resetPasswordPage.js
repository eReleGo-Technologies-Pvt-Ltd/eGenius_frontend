import { CONFIG } from '../../../core/config.js';
import { authService } from '../../../business/auth/authService.js';
import { createAlert } from '../../../core/notify.js';
import { setBusy, setFieldsLocked } from '../../../core/formUtils.js';

const REDIRECT_DELAY_MS = 1500;

const form = document.getElementById('resetForm');
const submitButton = document.getElementById('submit');
const alertBox = createAlert('resetMessage');
const token = new URLSearchParams(window.location.search).get('token');   // from the e-mailed reset link
if (token) window.history.replaceState(null, '', window.location.pathname);   // keep the secret out of history / referrers
let isSubmitting = false;

if (!token) alertBox.error('This reset link is not valid. Please request a new one.');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (isSubmitting) return;               // block double submits
  alertBox.clear();

  isSubmitting = true; setBusy(submitButton, true, 'Resetting...'); setFieldsLocked(form, true);
  try {
    const message = await authService.resetPassword({
      token,
      password: form.elements.password.value,
      confirmation: form.elements.confirmation.value,
    });
    alertBox.success(message);
    setTimeout(() => window.location.assign(CONFIG.PAGES.LOGIN), REDIRECT_DELAY_MS);
  } catch (error) {
    alertBox.error(error.message);
    form.elements.password.value = '';
    form.elements.confirmation.value = '';
    isSubmitting = false; setBusy(submitButton, false); setFieldsLocked(form, false);
    form.elements.password.focus();
  }
});
