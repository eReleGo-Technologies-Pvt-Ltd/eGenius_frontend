import { readFieldValues } from '../../../core/formUtils.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { fillSelectOptions } from '../../components/selectOptions.js';

// Shared by the Add Module and Edit Module pages (same form, same dropdown of parent modules).
const PARENT_FIELD = 'parentId';

export const readModuleForm = (form, service) => readFieldValues(form, service.fields.map(({ name }) => name));

// Fills the "Parent Modules" dropdown from GET /modules/options.
export async function loadParentModules(form, service) {
  fillSelectOptions(form.elements[PARENT_FIELD], await service.loadOptions(PARENT_FIELD));
  enhanceSelectPickers(form);
}
