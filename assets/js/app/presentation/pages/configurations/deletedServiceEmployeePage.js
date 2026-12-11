import { serviceEmployeeService } from '../../../business/configurations/serviceEmployeeService.js';
import { setBusy } from '../../../core/formUtils.js';
import { capitalizeWords } from '../../../core/textUtils.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

const RESTORE_ACTION = 'restore';
const RESTORE_CONFIRM_TEXT = 'Are you sure you want to restore this?';
const RESTORE_CONFIRM_BUTTON = 'Yes, restore it!';
const RESTORE_ALL_CONFIRM_TEXT = 'Are you sure you want to restore all deleted employees?';
const RESTORE_ALL_CONFIRM_BUTTON = 'Yes, restore all!';
const RESTORED_FALLBACK = 'Employee restored successfully.';

const tableMount = document.getElementById('deletedEmployeeTable');
const restoreAllButton = document.getElementById('restoreAll');

const canRestore = ({ actions }) => !Array.isArray(actions) || actions.includes(RESTORE_ACTION);

function buildActionCell(employee) {
  const cell = h('td', 'text-sm text-center');
  if (canRestore(employee)) cell.appendChild(iconLink('restore', 'Restore', 'mdi-backup-restore', { href: '#', 'data-id': employee.id }));
  return cell;
}

const buildRow = (employee, serialNumber) => h('tr', '', {},
  createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
  createElement('td', 'text-sm font-weight-normal', employee.employeeId),
  createElement('td', 'text-sm font-weight-normal text-wrap', capitalizeWords(employee.fullName)),
  createElement('td', 'text-sm font-weight-normal', employee.roleName),
  createElement('td', 'text-sm font-weight-normal', employee.phone),
  createElement('td', 'text-sm font-weight-normal text-wrap', capitalizeWords(employee.reportingManagerName)),
  buildActionCell(employee));

// Swagger sorts only by name, employeeId, email and createdAt, so Role, Phone and Reporting Manager cannot be sorted.
const deletedTable = createDataTable({
  mount: tableMount,
  columns: [
    { label: 'S.N.' },
    { label: 'Employee ID', sortKey: 'employeeId' },
    { label: 'Name', sortKey: 'name' },
    { label: 'Role' },
    { label: 'Phone' },
    { label: 'Reporting Manager' },
    { label: 'Action', className: 'text-center' },
  ],
  load: (query) => serviceEmployeeService.deleted(query),
  renderRow: buildRow,
  searchPlaceholder: 'Employee',
  emptyText: 'No deleted employees found.',
  onError: reportError,
});

// Restore one: confirm, POST /{id}/restore, success popup, reload after OK (409 EMAIL_TAKEN is an orange warning)
tableMount.addEventListener('click', async (event) => {
  const button = event.target.closest('.restore');
  if (!button) return;
  event.preventDefault();
  if (!(await popup.confirm(RESTORE_CONFIRM_TEXT, RESTORE_CONFIRM_BUTTON))) return;
  try {
    const result = await serviceEmployeeService.restore(button.dataset.id);
    await popup.success((result && result.message) || RESTORED_FALLBACK);
    deletedTable.reload();
  } catch (error) {
    reportError(error);
  }
});

// The server's own text, or a summary built from { restored, skipped }
function restoredAllMessage(result) {
  if (result && result.message) return result.message;
  const counts = (result && result.data) || {};
  return `Restored: ${counts.restored ?? 0}, Skipped: ${counts.skipped ?? 0}.`;
}

restoreAllButton.addEventListener('click', async () => {
  if (!(await popup.confirm(RESTORE_ALL_CONFIRM_TEXT, RESTORE_ALL_CONFIRM_BUTTON))) return;
  setBusy(restoreAllButton, true, 'Restoring...');
  let result;
  try {
    result = await serviceEmployeeService.restoreAll();
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(restoreAllButton, false);           // release the button now: the popup below waits for the user to press OK
  }
  await popup.success(restoredAllMessage(result));
  deletedTable.reload();
});

deletedTable.reload();
