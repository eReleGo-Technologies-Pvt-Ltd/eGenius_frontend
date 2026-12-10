import { serviceModulePermissionService } from '../../../business/configurations/serviceModulePermissionService.js';
import { clearInvalidOnInput, validateRequired } from '../../../core/formUtils.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { reportError } from '../../components/reportError.js';
import { renderPermissionGrid } from './serviceModulePermissionGrid.js';
import { submitPermissions } from './submitServiceModulePermission.js';

const permissionForm = document.getElementById('menuPermissionForm');
const submitButton = document.getElementById('submit');
const roleSelect = document.getElementById('role_name');
const accordion = document.getElementById('accordionExample');

// GET /form: the roles for the dropdown and the module tree for the accordion
async function showForm() {
  try {
    const { roles, modules } = await serviceModulePermissionService.loadForm();
    fillSelectOptions(roleSelect, roles.map(({ id, displayName }) => ({ value: id, label: displayName })));
    enhanceSelectPickers(permissionForm);
    renderPermissionGrid(accordion, modules);
  } catch (error) {
    reportError(error);
  }
}

permissionForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validateRequired(permissionForm)) return;
  submitPermissions({
    button: submitButton,
    busyLabel: 'Submitting...',
    roleId: roleSelect.value,
    accordion,
    fallbackMessage: 'Menu permission added successfully.',
  });
});

clearInvalidOnInput(permissionForm);
showForm();
