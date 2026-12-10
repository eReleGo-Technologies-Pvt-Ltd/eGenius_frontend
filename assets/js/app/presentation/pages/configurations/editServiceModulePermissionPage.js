import { serviceModulePermissionService } from '../../../business/configurations/serviceModulePermissionService.js';
import { reportError } from '../../components/reportError.js';
import { popup } from '../../components/popup.js';
import { renderPermissionGrid } from './serviceModulePermissionGrid.js';
import { PERMISSION_LIST_PAGE, submitPermissions } from './submitServiceModulePermission.js';

const permissionForm = document.getElementById('menuPermissionForm');
const submitButton = document.getElementById('submit');
const roleNameInput = document.getElementById('organization_name');
const roleIdInput = document.getElementById('role_id');
const accordion = document.getElementById('accordionExample');
const roleId = new URLSearchParams(window.location.search).get('id');     // the Blade route is /etpl/service-module-permission/{id}

// GET /{roleId}: the role (read only) and the module tree with the role's actions
async function showRolePermissions() {
  if (!roleId) { await popup.error('Role not found.'); window.location.replace(PERMISSION_LIST_PAGE); return; }
  try {
    const { role, modules } = await serviceModulePermissionService.loadRolePermissions(roleId);
    roleNameInput.value = (role && role.displayName) || '';
    roleIdInput.value = (role && role.id) || '';
    renderPermissionGrid(accordion, modules, { preselect: true });
  } catch (error) {
    reportError(error);
  }
}

permissionForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submitPermissions({
    button: submitButton,
    busyLabel: 'Updating...',
    roleId: roleIdInput.value,
    accordion,
    fallbackMessage: 'Menu permission updated successfully.',
  });
});

showRolePermissions();
