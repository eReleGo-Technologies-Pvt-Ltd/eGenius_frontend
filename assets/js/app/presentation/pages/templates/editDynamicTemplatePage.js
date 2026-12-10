import { dynamicTemplateService } from '../../../business/templates/dynamicTemplateService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { popup } from '../../components/popup.js';
import { initDynamicTemplateForm } from './dynamicTemplateForm.js';
import { reportError } from '../../components/reportError.js';
import { initEditToggle } from './templateFormBehaviour.js';

const templateId = new URLSearchParams(window.location.search).get('id');       // the Blade route is /etpl/dynamic-template/{id}
const LIST_PAGE = pageUrl('pages/templates/dynamic-templates.html');

const form = document.getElementById('templateForm');
const submitButton = document.getElementById('submit');

const template = initDynamicTemplateForm(form);
const { setEditing } = initEditToggle({ form, editor: template.editor, textareaName: 'template_content' });

// ----- Update -----
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Updating...');
  let result;
  try {
    result = await dynamicTemplateService.update(templateId, template.read());
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Template updated successfully.');
  window.location.replace(LIST_PAGE);
});

async function start() {
  if (!templateId) { await popup.error('Template not found.'); window.location.replace(LIST_PAGE); return; }
  try {
    const [record] = await Promise.all([dynamicTemplateService.get(templateId), template.optionsReady]);   // dropdown options must exist before a value is selected
    form.elements.id_template.value = record.id;
    await template.show(record);
    setEditing(false);
  } catch (error) {
    reportError(error);
  }
}

clearInvalidOnInput(form);
start();
