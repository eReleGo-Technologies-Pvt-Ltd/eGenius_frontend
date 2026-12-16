import { serviceRoleService } from '../../../business/configurations/serviceRoleService.js';
import { allowOnlyLetters, clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';

const CONFLICT_STATUS = 409;           // "already exists" is shown as a warning, other errors as an error

const roleForm = document.getElementById('roleForm');
const repeater = document.getElementById('repeater');
const rowTemplate = document.getElementById('roleRowTemplate');
const editForm = document.getElementById('editForm');
const editPanel = window.bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('editOffcanvas'));
const saveButton = document.getElementById('saveRole');
const updateButton = document.getElementById('updateRole');

let rowCounter = 0;

function reportError(error) {
  if (error.status === 401) return;                        // the guard is already sending the user to login
  (error.status === CONFLICT_STATUS ? popup.warning : popup.error)(error.message);
}

// ----- "Add Role" form: one or more rows -----
function refreshRowButtons() {
  repeater.querySelectorAll('.role-row').forEach((row, index) => {
    row.querySelector('[data-action="add-row"]').hidden = index > 0;
    row.querySelector('[data-action="remove-row"]').hidden = index === 0;
  });
}

function addRow() {
  const row = rowTemplate.content.firstElementChild.cloneNode(true);
  rowCounter += 1;
  row.querySelectorAll('input').forEach((input) => {
    input.id = `${input.name}-${rowCounter}`;
    input.nextElementSibling.htmlFor = input.id;           // floating label points at its own input
    allowOnlyLetters(input);
  });
  repeater.appendChild(row);
  refreshRowButtons();
}

function resetRoleForm() {
  repeater.replaceChildren();
  addRow();
}

const readRows = () => [...repeater.querySelectorAll('.role-row')].map((row) => ({
  displayName: row.querySelector('[name="displayName"]').value,
  label: row.querySelector('[name="label"]').value,
}));

// One row: the server's own success text when it sends one; several rows: one summary.
function addedMessage({ created, messages }) {
  if (created > 1) return `${created} roles added successfully.`;
  return messages[0] || 'Role added successfully.';
}

// "Row n:" is only shown when several rows were submitted (as in the Blade, a single duplicate just says "This data already exists!").
function summarize({ created, failed }, rowCount) {
  const problems = failed.map((item) => (item.row && rowCount > 1 ? `Row ${item.row}: ${item.message}` : item.message)).join(' ');
  return created ? `${created} role(s) added. ${problems}`.trim() : problems;
}

repeater.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (button.dataset.action === 'add-row') addRow();
  if (button.dataset.action === 'remove-row') { button.closest('.role-row').remove(); refreshRowButtons(); }
});

roleForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(roleForm)) return;
  setBusy(saveButton, true, 'Submitting...');
  let result;
  const rowValues = readRows();
  try {
    result = await serviceRoleService.createMany(rowValues);
  } finally {
    setBusy(saveButton, false);                   // release the button now: the popup below waits for the user to press OK
  }
  if (result.created) { resetRoleForm(); roleTable.goToFirstPage(); }
  if (!result.failed.length) {
    await popup.success(addedMessage(result));
  } else {
    const onlyConflicts = result.failed.every((item) => item.status === CONFLICT_STATUS);   // "already exists" is a warning, as in the Blade
    await (result.created || onlyConflicts ? popup.warning : popup.error)(summarize(result, rowValues.length));
  }
});

// ----- Role list -----
function buildActionCell(role) {
  const cell = h('td', 'text-sm text-center');
  // Swagger: each row carries the actions the user may perform; when the list is absent, allow edit.
  const canEdit = !Array.isArray(role.actions) || role.actions.includes('edit');
  if (canEdit) {
    cell.appendChild(h('a', 'tooltip-trigger', { href: '#', role: 'button', title: 'Edit', 'aria-label': `Edit ${role.displayName}`, 'data-action': 'edit', 'data-id': role.id },
      createElement('i', 'mdi mdi-pencil text-dark table-icon')));
  }
  if (!Array.isArray(role.actions) || role.actions.includes('delete')) {
    cell.appendChild(h('a', 'ms-2 tooltip-trigger', { href: '#', role: 'button', title: 'Delete', 'aria-label': `Delete ${role.displayName}`, 'data-action': 'delete', 'data-id': role.id },
      createElement('i', 'mdi mdi-delete text-dark table-icon')));
  }
  return cell;
}

const buildRow = (role, serialNumber) => h('tr', '', {},
  createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
  createElement('td', 'text-sm font-weight-normal', role.displayName),
  createElement('td', 'text-sm font-weight-normal', role.label),
  buildActionCell(role));

const roleTable = createDataTable({
  mount: document.getElementById('roleTable'),
  columns: [
    { label: 'S.N.' },
    { label: 'Display Name', sortKey: 'displayName' },   // TODO(UNVERIFIED): confirm the sortable field names with the Java team
    { label: 'Role Label', sortKey: 'label' },
    { label: 'Action', className: 'text-center' },
  ],
  columnWidths: [5, 42, 43, 10],                       // the Blade's column widths
  load: (query) => serviceRoleService.list(query),
  renderRow: buildRow,
  searchPlaceholder: 'Role',
  emptyText: 'No roles found.',
  onError: reportError,
});

// ----- Edit role (side panel) -----
document.getElementById('roleTable').addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action="edit"]');
  if (!button) return;
  event.preventDefault();
  try {
    const role = await serviceRoleService.get(button.dataset.id);
    editForm.elements.id.value = role.id;
    editForm.elements.displayName.value = role.displayName || '';
    editForm.elements.label.value = role.label || '';
    editPanel.show();
  } catch (error) {
    reportError(error);
  }
});

editForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(editForm)) return;
  setBusy(updateButton, true, 'Updating...');
  let result;
  try {
    result = await serviceRoleService.update(editForm.elements.id.value, { displayName: editForm.elements.displayName.value, label: editForm.elements.label.value });
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(updateButton, false);                 // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Role updated successfully.');   // popup first, as in the Blade; panel and list refresh after OK
  editPanel.hide();
  roleTable.reload();
});

[roleForm, editForm].forEach(clearInvalidOnInput);
editForm.querySelectorAll('input[type="text"]').forEach(allowOnlyLetters);

resetRoleForm();
roleTable.reload();

// ----- Delete role (confirm, DELETE, success popup, reload) -----
document.getElementById('roleTable').addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action="delete"]');
  if (!button) return;
  event.preventDefault();
  if (!(await popup.confirmDelete())) return;
  try {
    const result = await serviceRoleService.remove(button.dataset.id);
    await popup.success((result && result.message) || 'Role deleted successfully.');
    roleTable.reload();
  } catch (error) {
    reportError(error);
  }
});
