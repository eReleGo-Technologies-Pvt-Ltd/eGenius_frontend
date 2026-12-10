import { authService } from '../../../business/auth/authService.js';
import { createAlert } from '../../../core/notify.js';
import { setBusy, setFieldsLocked } from '../../../core/formUtils.js';

const form = document.getElementById('forgotForm');
const submitButton = document.getElementById('submit');
const alertBox = createAlert('forgotMessage');
let isSubmitting = false;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (isSubmitting) return;               // block double submits
  alertBox.clear();

  isSubmitting = true; setBusy(submitButton, true, 'Sending...'); setFieldsLocked(form, true);
  try {
    const message = await authService.forgotPassword({ email: form.elements.email.value, guard: form.elements.guard.value });
    alertBox.success(message);
    form.elements.email.value = '';
  } catch (error) {
    alertBox.error(error.message);
  } finally {
    isSubmitting = false; setBusy(submitButton, false); setFieldsLocked(form, false);
  }
});
