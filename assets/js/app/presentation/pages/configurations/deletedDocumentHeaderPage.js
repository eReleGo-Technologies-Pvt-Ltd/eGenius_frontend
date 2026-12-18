import { documentHeaderService } from '../../../business/configurations/documentHeaderService.js';
import { setBusy } from '../../../core/formUtils.js';
import { capitalizeWords } from '../../../core/textUtils.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

const RESTORE_ACTIONS = ['restore', 'create'];   // Laravel gates this button on the doc-heading `create` permission
const RESTORE_CONFIRM_TEXT = 'Are you sure you want to restore this?';
const RESTORE_CONFIRM_BUTTON = 'Yes, restore it!';
const RESTORE_ALL_CONFIRM_TEXT = 'Are you sure you want to restore all deleted document headers?';
const RESTORE_ALL_CONFIRM_BUTTON = 'Yes, restore all!';
const RESTORED_FALLBACK = 'Data restored successfully!';

const tableMount = document.getElementById('deletedDocumentHeaderTable');
const restoreAllButton = document.getElementById('restoreAll');

const canRestore = ({ actions }) => !Array.isArray(actions) || RESTORE_ACTIONS.some((action) => actions.includes(action));

function buildActionCell(item) {
  const cell = h('td', 'text-sm text-center');
  if (canRestore(item)) cell.appendChild(iconLink('restore', 'Restore', 'mdi-backup-restore', { href: '#', 'data-id': item.id }));
  return cell;
}

const buildRow = (item, serialNumber) => h('tr', '', {},
  createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
  createElement('td', 'text-sm font-weight-normal text-wrap', capitalizeWords(item.name || '')),   // the list shows the name with ucwords
  buildActionCell(item));

const deletedTable = createDataTable({
  mount: tableMount,
  columns: [
    { label: 'S.N.' },
    { label: 'Document Header', sortKey: 'name' },
    { label: 'Action', className: 'text-center' },
  ],
  load: (query) => documentHeaderService.deleted(query),
  renderRow: buildRow,
  searchPlaceholder: 'Document Header',
  emptyText: 'No deleted document headers found.',
  onError: reportError,
});

// Restore one: confirm, POST /{id}/restore, success popup, reload after OK
tableMount.addEventListener('click', async (event) => {
  const button = event.target.closest('.restore');
  if (!button) return;
  event.preventDefault();
  if (!(await popup.confirm(RESTORE_CONFIRM_TEXT, RESTORE_CONFIRM_BUTTON))) return;
  try {
    const result = await documentHeaderService.restore(button.dataset.id);
    await popup.success((result && result.message) || RESTORED_FALLBACK);
    deletedTable.reload();
  } catch (error) {
    reportError(error);
  }
});

// Restore all: the response has no counts, so only the server's text (or the fallback) is shown
restoreAllButton.addEventListener('click', async () => {
  if (!(await popup.confirm(RESTORE_ALL_CONFIRM_TEXT, RESTORE_ALL_CONFIRM_BUTTON))) return;
  setBusy(restoreAllButton, true, 'Restoring...');
  let result;
  try {
    result = await documentHeaderService.restoreAll();
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(restoreAllButton, false);           // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || RESTORED_FALLBACK);
  deletedTable.reload();
});

deletedTable.reload();
