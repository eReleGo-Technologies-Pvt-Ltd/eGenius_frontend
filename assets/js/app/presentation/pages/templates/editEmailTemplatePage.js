import { emailTemplateService } from '../../../business/templates/emailTemplateService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { popup } from '../../components/popup.js';
import { initEmailTemplateForm } from './emailTemplateForm.js';
import { reportError } from '../../components/reportError.js';
import { initEditToggle } from './templateFormBehaviour.js';

const templateId = new URLSearchParams(window.location.search).get('id');       // the Blade route is /etpl/email-template/{id}
const LIST_PAGE = pageUrl('pages/templates/email-templates.html');

const form = document.getElementById('emailTemplateSettingForm');
const submitButton = document.getElementById('submit');

const email = initEmailTemplateForm(form);
const { setEditing } = initEditToggle({ form, editor: email.editor });
let actionTrigger = '';                                    // kept as saved: the Blade form cannot change it

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Updating...');
  let result;
  try {
    result = await emailTemplateService.update(templateId, { ...email.read(), actionTrigger });
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);                          // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Email template updated successfully.');
  window.location.replace(LIST_PAGE);
});

async function start() {
  if (!templateId) { await popup.error('Email template not found.'); window.location.replace(LIST_PAGE); return; }
  try {
    const [template] = await Promise.all([emailTemplateService.get(templateId), email.optionsReady]);   // dropdown options must exist before a value is selected
    form.elements.id_template.value = template.id;
    actionTrigger = template.actionTrigger || '';
    email.show(template);
    await email.refreshTokens();
    setEditing(false);
  } catch (error) {
    reportError(error);
  }
}

clearInvalidOnInput(form);
start();
