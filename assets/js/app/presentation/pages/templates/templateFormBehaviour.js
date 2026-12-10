import { loadTemplateTokenOptions } from '../../../business/templates/templateTokenService.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { fillTokenSelect } from '../../components/tokenSelect.js';
import { reportError } from '../../components/reportError.js';

// Behaviour shared by the SMS and email template forms (the Blade copies it in each page).
const HIDDEN_CLASS = 'd-none';
const DISABLED_CLASS = 'disabled';

// "Select Variables": the tokens of the chosen module are loaded into the dropdown, and choosing one inserts it into the editor.
//   const { refreshTokens } = initTemplateTokens({ form, editor, instituteIdOf: () => form.elements.id_institute.value });
export function initTemplateTokens({ form, editor, instituteIdOf = () => '' }) {
  const { modules, tokens } = form.elements;

  async function refreshTokens() {
    if (!modules.value) { fillTokenSelect(tokens, []); return; }
    try {
      fillTokenSelect(tokens, await loadTemplateTokenOptions(modules.value, instituteIdOf()));
    } catch (error) {
      reportError(error);
    }
  }

  modules.addEventListener('change', refreshTokens);
  tokens.addEventListener('change', () => { if (tokens.value) editor.insertHtml(tokens.value); });
  return { refreshTokens };
}

// Edit pages show the template read-only until Edit is pressed; Close makes it read-only again.
// The fields to unlock are the .selectEditable dropdowns, the .editable inputs and the editor (and its textarea).
export function initEditToggle({ form, editor, textareaName = 'template_description' }) {
  const editButtons = document.querySelector('.editButtonDiv');
  const saveButtons = document.querySelector('.addButtonDiv');

  function setEditing(isEditing) {
    form.querySelectorAll('.selectEditable').forEach((select) => select.classList.toggle(DISABLED_CLASS, !isEditing));
    enhanceSelectPickers(form);
    editor.setReadOnly(!isEditing);
    if (isEditing) form.elements[textareaName].disabled = false;     // the Blade enables the textarea when Edit is pressed
    form.querySelectorAll('.editable').forEach((input) => { input.readOnly = !isEditing; });
    editButtons.classList.toggle(HIDDEN_CLASS, isEditing);
    saveButtons.classList.toggle(HIDDEN_CLASS, !isEditing);
  }

  document.querySelector('.editButton').addEventListener('click', () => setEditing(true));
  document.querySelector('.cancelButton').addEventListener('click', () => setEditing(false));
  return { setEditing };
}
