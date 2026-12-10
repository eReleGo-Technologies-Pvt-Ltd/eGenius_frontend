import { smsTemplateService } from '../../../business/templates/smsTemplateService.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { createRichTextEditor } from '../../components/richTextEditor.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { initTemplateTokens } from './templateFormBehaviour.js';
import { reportError } from '../../components/reportError.js';

// Shared by the Add SMS Template and Edit SMS Template pages: dropdowns from the API, the rich text editor and the "Select Variables" dropdown.
//   const sms = initSmsTemplateForm(form);   await sms.optionsReady;   sms.read()   sms.editor
export function initSmsTemplateForm(form) {
  const { elements } = form;
  const editor = createRichTextEditor('template_description');

  async function fillDropdown(name, load) {
    if (elements[name].tagName !== 'SELECT') return;                 // the edit page shows the institute as text
    fillSelectOptions(elements[name], await load());
    enhanceSelectPickers(form);
  }

  const optionsReady = Promise.all([
    fillDropdown('id_institute', smsTemplateService.loadInstitutes),
    fillDropdown('sender_id', smsTemplateService.loadSenderIds),
    fillDropdown('modules', smsTemplateService.loadModules),
  ]).catch(reportError);

  const { refreshTokens } = initTemplateTokens({ form, editor, instituteIdOf: () => elements.id_institute.value });

  const read = () => ({
    instituteId: elements.id_institute.value,
    senderId: elements.sender_id.value,
    moduleLabel: elements.modules.value,
    templateId: elements.template_id.value,
    templateName: elements.template_name.value,
    templateDetail: editor.getData(),
  });

  return { editor, optionsReady, refreshTokens, read };
}
