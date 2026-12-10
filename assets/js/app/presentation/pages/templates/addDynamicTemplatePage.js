import { dynamicTemplateService } from '../../../business/templates/dynamicTemplateService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { popup } from '../../components/popup.js';
import { initDynamicTemplateForm } from './dynamicTemplateForm.js';
import { reportError } from '../../components/reportError.js';

const form = document.getElementById('templateForm');
const submitButton = document.getElementById('submit');
const LIST_PAGE = pageUrl('pages/templates/dynamic-templates.html');

const template = initDynamicTemplateForm(form);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await dynamicTemplateService.create(template.read());
  } catch (error) {
    reportError(error);                         // an "already exists" answer (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Template added successfully.');
  window.location.replace(LIST_PAGE);
});

clearInvalidOnInput(form);
