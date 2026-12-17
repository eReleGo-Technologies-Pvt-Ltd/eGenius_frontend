import { moduleService } from '../../../business/developer/moduleService.js';
import { pageUrl } from '../../../core/config.js';
import { resetForm, setBusy, validateRequired, clearInvalidOnInput } from '../../../core/formUtils.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { iconLink } from '../../components/actionIcons.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { loadParentModules, readModuleForm } from './moduleForm.js';
import { reportError } from '../../components/reportError.js';

const moduleForm = document.getElementById('moduleForm');
const submitButton = document.getElementById('submit');
const CELL_CLASS = 'text-sm font-weight-normal text-wrap text-break';   // long values wrap inside their fixed-width column

// ----- Module list (same columns as the Blade) -----
const textColumn = (label, sortKey, text) => ({ label, sortKey, text });   // sortKey null = not sortable
const listColumns = [
  textColumn('Module Label', 'moduleLabel', (item) => item.moduleLabel),     // The API sorts modules only by moduleLabel, displayName and createdAt (its 400 message lists them)
  textColumn('Display Name', 'displayName', (item) => item.displayName),
  textColumn('Parent', null, (item) => item.parentDisplayName),
  textColumn('File Path', null, (item) => item.filePath),
  textColumn('Access For', null, (item) => item.accessFor),
  textColumn('Page Name', null, (item) => item.page),
  textColumn('Type', null, (item) => item.type),
];

function buildActionCell(item) {
  const cell = h('td', 'text-sm');
  // Swagger: each row carries the actions the user may perform; when the list is absent, allow all.
  const isAllowed = (action) => !Array.isArray(item.actions) || item.actions.includes(action);
  if (isAllowed('edit')) cell.appendChild(iconLink('', 'Edit', 'mdi-pencil', { href: pageUrl(`pages/developer/edit-module.html?id=${encodeURIComponent(item.id)}`) }));
  if (isAllowed('delete')) cell.appendChild(iconLink('ms-2 delete', 'Delete', 'mdi-delete', { href: '#', 'data-id': item.id }));
  return cell;
}

const buildRow = (item, serialNumber) => h('tr', '', {},
  createElement('td', CELL_CLASS, String(serialNumber)),
  listColumns.map((column) => createElement('td', CELL_CLASS, column.text(item) || '')),
  buildActionCell(item));

const moduleTable = createDataTable({
  mount: document.getElementById('moduleTable'),
  columns: [{ label: 'S.N.' }, ...listColumns.map(({ label, sortKey }) => ({ label, sortKey })), { label: 'Action' }],
  load: (query) => moduleService.list(query),
  renderRow: buildRow,
  columnWidths: [5, 15, 15, 13, 18, 8, 12, 6, 8],       // fixed widths (sum 100) so the columns do not shift when the rows change
  searchPlaceholder: 'Module',
  emptyText: 'No modules found.',
  onError: reportError,
});

// ----- Add module -----
moduleForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(moduleForm)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await moduleService.create(readModuleForm(moduleForm, moduleService));
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);                 // release the button now: the popup below waits for the user to press OK
  }
  resetForm(moduleForm);
  enhanceSelectPickers(moduleForm);
  moduleTable.goToFirstPage();
  await popup.success((result && result.message) || 'Module added successfully.');
});

// ----- Delete module -----
document.getElementById('moduleTable').addEventListener('click', async (event) => {
  const button = event.target.closest('.delete');
  if (!button) return;
  event.preventDefault();
  if (!(await popup.confirmDelete())) return;
  try {
    const result = await moduleService.remove(button.dataset.id);
    moduleTable.reload();
    await popup.success((result && result.message) || 'Module deleted successfully.');
  } catch (error) {
    reportError(error);
  }
});

clearInvalidOnInput(moduleForm);
loadParentModules(moduleForm, moduleService).catch(reportError);
moduleTable.reload();
