import { emailTemplateService } from '../../../business/templates/emailTemplateService.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { createRichTextEditor } from '../../components/richTextEditor.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { reportError } from '../../components/reportError.js';
import { initTemplateTokens } from './templateFormBehaviour.js';

const EDITOR_HEIGHT = 250;          // the Blade's editor is 250px high and resizable

// Shared by the Add Email Template and Edit Email Template pages: dropdowns from the API, the rich text editor and the "Select Variables" dropdown.
//   const email = initEmailTemplateForm(form);   await email.optionsReady;   email.read()   email.show(template)
export function initEmailTemplateForm(form) {
  const { elements } = form;
  const editor = createRichTextEditor('template_description', { height: EDITOR_HEIGHT, resize: true });
  const { refreshTokens } = initTemplateTokens({ form, editor });           // the email form asks for the tokens of the module only

  async function fillDropdown(names, load) {
    const options = await load();
    names.forEach((name) => fillSelectOptions(elements[name], options));
    enhanceSelectPickers(form);
  }

  const optionsReady = Promise.all([
    fillDropdown(['modules'], emailTemplateService.loadModules),
    fillDropdown(['email_to', 'email_cc[]'], emailTemplateService.loadRoles),
  ]).catch(reportError);

  const selectedValues = (select) => [...select.selectedOptions].map((option) => option.value);

  const read = () => ({
    moduleLabel: elements.modules.value,
    templateName: elements.template_name.value,
    emailTo: elements.email_to.value,
    emailCc: selectedValues(elements['email_cc[]']),
    emailSubject: elements.subject_name.value,
    templateDetail: editor.getData(),
  });

  // Puts a saved template into the form (edit page)
  function show(template) {
    elements.modules.value = template.moduleLabel || '';
    elements.template_name.value = template.templateName || '';
    elements.email_to.value = template.emailTo || '';
    [...elements['email_cc[]'].options].forEach((option) => { option.selected = (template.emailCc || []).includes(option.value); });
    elements.subject_name.value = template.emailSubject || '';
    editor.setData(template.templateDetail || '');
    enhanceSelectPickers(form);
  }

  return { editor, optionsReady, refreshTokens, read, show };
}
