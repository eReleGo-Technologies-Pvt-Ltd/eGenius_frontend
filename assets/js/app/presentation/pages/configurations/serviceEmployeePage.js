import { serviceEmployeeService } from '../../../business/configurations/serviceEmployeeService.js';
import { pageUrl } from '../../../core/config.js';
import { allowOnlyLetters, clearInvalidOnInput, resetForm, setBusy, validateRequired } from '../../../core/formUtils.js';
import { capitalizeWords } from '../../../core/textUtils.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { enableTooltip } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { EMPLOYEE_EDIT_PAGE, loadEmployeeOptions, prepareEmployeeForm, readEmployeeValues, refreshEmployeeSelects } from './serviceEmployeeForm.js';

const ACTIVE_STATUS = 'ACTIVE';
const TOGGLE_ACTIONS = ['toggle-status', 'create'];           // Swagger: the status switch "needs create, as Laravel's switch"
const DELETE_CONFIRM_BUTTON = 'Yes, change it!';              // the Blade's own text for the delete confirm button
const ADDED_FALLBACK = 'Employee added successfully.';
const DELETED_FALLBACK = 'Employee deleted successfully.';
const STATUS_FALLBACK = 'Status changed successfully.';

const employeeForm = document.getElementById('employeeForm');
const submitButton = document.getElementById('submit');
const tableMount = document.getElementById('employeeTable');

// ----- Add Employee -----
['employee_name', 'employee_middle_name', 'employee_last_name'].forEach((name) => allowOnlyLetters(employeeForm.elements[name]));
prepareEmployeeForm(employeeForm);
clearInvalidOnInput(employeeForm);

async function prepareDropdowns() {
  try {
    await loadEmployeeOptions(employeeForm);
  } catch (error) {
    reportError(error);
  }
  refreshEmployeeSelects(employeeForm);
}

employeeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(employeeForm)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await serviceEmployeeService.create(readEmployeeValues(employeeForm));
  } catch (error) {
    reportError(error);                         // an "already exists" answer (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || ADDED_FALLBACK);
  resetForm(employeeForm);
  refreshEmployeeSelects(employeeForm);
  employeeTable.goToFirstPage();
});

// ----- Employee list -----
const canDo = (employee, ...actions) => !Array.isArray(employee.actions) || actions.some((action) => employee.actions.includes(action));

// Active / Inactive switch (same markup as the Blade)
function statusSwitch(employee) {
  const isActive = employee.status === ACTIVE_STATUS;
  const link = h('a', 'form-check form-switch ms-2', { 'data-bs-toggle': 'tooltip', 'data-bs-placement': 'top', title: 'Active/Inactive' },
    h('input', `form-check-input change_employee_status${isActive ? ' checked' : ''}`, { type: 'checkbox', id: 'tableSwitchCheckDefault', 'data-id': employee.id, checked: isActive }),
    h('label', 'form-check-label', { for: 'tableSwitchCheckDefault' }));
  enableTooltip(link);
  return link;
}

function editUrl(id) {
  const url = new URL(pageUrl(EMPLOYEE_EDIT_PAGE));
  url.searchParams.set('id', id);
  return url.href;
}

function buildActionCell(employee) {
  const cell = h('td', 'text-sm text-center');
  if (canDo(employee, 'edit')) cell.appendChild(iconLink('', 'Edit', 'mdi-pencil', { href: editUrl(employee.id) }));
  if (canDo(employee, 'delete')) cell.appendChild(iconLink('ms-2 delete', 'Delete', 'mdi-delete', { href: '#', 'data-id': employee.id }));
  if (canDo(employee, ...TOGGLE_ACTIONS)) cell.appendChild(statusSwitch(employee));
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
const employeeTable = createDataTable({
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
  load: (query) => serviceEmployeeService.list(query),
  renderRow: buildRow,
  searchPlaceholder: 'Employee',
  emptyText: 'No employees found.',
  onError: reportError,
});

// Change the status: confirm, POST toggle-status, success popup, reload (Cancel reloads too, so the switch goes back)
tableMount.addEventListener('click', async (event) => {
  const toggle = event.target.closest('.change_employee_status');
  if (!toggle) return;
  event.preventDefault();
  if (!(await popup.confirmStatusChange())) { employeeTable.reload(); return; }
  try {
    const result = await serviceEmployeeService.toggleStatus(toggle.dataset.id);
    await popup.success((result && result.message) || STATUS_FALLBACK);
  } catch (error) {
    reportError(error);
  }
  employeeTable.reload();
});

// Delete: confirm, DELETE, success popup, reload
tableMount.addEventListener('click', async (event) => {
  const button = event.target.closest('.delete');
  if (!button) return;
  event.preventDefault();
  if (!(await popup.confirmDelete(DELETE_CONFIRM_BUTTON))) return;
  try {
    const result = await serviceEmployeeService.remove(button.dataset.id);
    await popup.success((result && result.message) || DELETED_FALLBACK);
    employeeTable.reload();
  } catch (error) {
    reportError(error);
  }
});

prepareDropdowns();
employeeTable.reload();
