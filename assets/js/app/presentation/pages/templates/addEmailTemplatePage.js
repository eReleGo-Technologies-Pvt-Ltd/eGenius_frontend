import { emailTemplateService } from '../../../business/templates/emailTemplateService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { popup } from '../../components/popup.js';
import { initEmailTemplateForm } from './emailTemplateForm.js';
import { reportError } from '../../components/reportError.js';

const form = document.getElementById('emailTemplateSettingForm');
const submitButton = document.getElementById('submit');
const LIST_PAGE = pageUrl('pages/templates/email-templates.html');

const email = initEmailTemplateForm(form);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await emailTemplateService.create(email.read());
  } catch (error) {
    reportError(error);                         // an "already exists" answer (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Email template added successfully.');
  window.location.replace(LIST_PAGE);
});

clearInvalidOnInput(form);
