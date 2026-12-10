import { authService } from '../../../business/auth/authService.js';
import { createAlert } from '../../../core/notify.js';
import { setBusy, setFieldsLocked } from '../../../core/formUtils.js';

const form = document.getElementById('loginForm');
const submitButton = document.getElementById('submit');
const alertBox = createAlert('loginMessage');
let isSubmitting = false;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (isSubmitting) return;               // block double submits
  alertBox.clear();

  const username = form.elements.username.value.trim();
  const password = form.elements.password.value;
  const remember = form.elements.rememberMe.checked;

  isSubmitting = true; setBusy(submitButton, true, 'Signing in...'); setFieldsLocked(form, true);
  try {
    const { redirectTo } = await authService.login({ username, password, remember });
    alertBox.success('Login successful.');
    setTimeout(() => window.location.assign(redirectTo), 800);
  } catch (error) {
    alertBox.error(error.message);
    form.elements.password.value = '';
    isSubmitting = false; setBusy(submitButton, false); setFieldsLocked(form, false);
    (username ? form.elements.password : form.elements.username).focus();
  }
});
