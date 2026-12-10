import { smsTemplateService } from '../../../business/templates/smsTemplateService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { initSmsTemplateForm } from './smsTemplateForm.js';
import { initEditToggle } from './templateFormBehaviour.js';

const templateId = new URLSearchParams(window.location.search).get('id');       // the Blade route is /etpl/sms-template/{id}
const LIST_PAGE = pageUrl('pages/templates/sms-templates.html');

const form = document.getElementById('smsTemplateSettingForm');
const submitButton = document.getElementById('submit');

const sms = initSmsTemplateForm(form);

const { setEditing } = initEditToggle({ form, editor: sms.editor });

// ----- Update -----
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Updating...');
  let result;
  try {
    const { instituteId, ...values } = sms.read();            // the institute cannot be changed
    result = await smsTemplateService.update(templateId, values);
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);                             // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'SMS template updated successfully.');
  window.location.replace(LIST_PAGE);
});

async function start() {
  if (!templateId) { await popup.error('SMS template not found.'); window.location.replace(LIST_PAGE); return; }
  try {
    const [template] = await Promise.all([smsTemplateService.get(templateId), sms.optionsReady]);   // dropdown options must exist before a value is selected
    form.elements.id_template.value = template.id;
    form.elements.institute_name.value = template.instituteName || '';
    form.elements.id_institute.value = template.instituteId || '';
    form.elements.sender_id.value = template.senderId || '';
    form.elements.modules.value = template.moduleLabel || '';
    form.elements.template_id.value = template.templateId || '';
    form.elements.template_name.value = template.templateName || '';
    sms.editor.setData(template.templateDetail || '');
    enhanceSelectPickers(form);
    await sms.refreshTokens();
    setEditing(false);
  } catch (error) {
    reportError(error);
  }
}

clearInvalidOnInput(form);
start();
