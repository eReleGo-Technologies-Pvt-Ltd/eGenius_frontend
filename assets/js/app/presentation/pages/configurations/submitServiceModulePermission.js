import { serviceModulePermissionService } from '../../../business/configurations/serviceModulePermissionService.js';
import { pageUrl } from '../../../core/config.js';
import { setBusy } from '../../../core/formUtils.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { readPermissionGrid } from './serviceModulePermissionGrid.js';

export const PERMISSION_LIST_PAGE = pageUrl('pages/configurations/service-module-permission.html');

// Shared by the add and edit pages (the Blade posts both to the same route): sends the role and every module of the grid,
// shows the server's message, then goes back to the list. The busy button is released before the popup waits for OK.
export async function submitPermissions({ button, busyLabel, roleId, accordion, fallbackMessage }) {
  setBusy(button, true, busyLabel);
  let result;
  try {
    result = await serviceModulePermissionService.save(roleId, readPermissionGrid(accordion));
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(button, false);
  }
  await popup.success((result && result.message) || fallbackMessage);
  window.location.replace(PERMISSION_LIST_PAGE);
}
