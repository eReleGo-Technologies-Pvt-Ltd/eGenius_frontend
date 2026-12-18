import { contentPageService } from '../../../business/templates/contentPageService.js';
import { setBusy } from '../../../core/formUtils.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

const ACTIVE_STATUS = 'ACTIVE';
const RESTORE_ACTION = 'restore';
const RESTORE_CONFIRM_TEXT = 'Are you sure you want to restore this?';
const RESTORE_CONFIRM_BUTTON = 'Yes, restore it!';
const RESTORE_ALL_CONFIRM_TEXT = 'Are you sure you want to restore all deleted content pages?';
const RESTORE_ALL_CONFIRM_BUTTON = 'Yes, restore all!';
const RESTORED_FALLBACK = 'Data restored successfully!';      // ContentPagesService::restore

const tableMount = document.getElementById('deletedContentPageTable');
const restoreAllButton = document.getElementById('restoreAll');

const canRestore = ({ actions }) => !Array.isArray(actions) || actions.includes(RESTORE_ACTION);

// Same badge as the Content Page List
const statusBadge = ({ status }) => createElement('span', `badge badge-pill ${status === ACTIVE_STATUS ? 'badge-soft-success' : 'badge-soft-danger'} rounded-pill fs-12`, status);

function buildActionCell(page) {
  const cell = h('td', 'text-sm text-center');
  if (canRestore(page)) cell.appendChild(iconLink('restore', 'Restore', 'mdi-backup-restore', { href: '#', 'data-id': page.id }));
  return cell;
}

const buildRow = (page, serialNumber) => h('tr', '', {},
  createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
  createElement('td', 'text-sm font-weight-normal text-wrap', page.instituteName),
  createElement('td', 'text-sm font-weight-normal text-wrap', page.pageName),
  h('td', 'text-sm', {}, statusBadge(page)),
  buildActionCell(page));

// The API sorts content pages only by pageName, pageOrder, status and createdAt, so Institute has no sortKey.
const deletedTable = createDataTable({
  mount: tableMount,
  columns: [
    { label: 'S.N.' },
    { label: 'Institute' },
    { label: 'Page Name', sortKey: 'pageName' },
    { label: 'Status', sortKey: 'status' },
    { label: 'Action', className: 'text-center' },
  ],
  load: (query) => contentPageService.deleted(query),
  renderRow: buildRow,
  searchPlaceholder: 'Content page',
  emptyText: 'No deleted content pages found.',
  onError: reportError,
});

// Restore one: confirm, POST /{id}/restore, success popup, reload after OK
tableMount.addEventListener('click', async (event) => {
  const button = event.target.closest('.restore');
  if (!button) return;
  event.preventDefault();
  if (!(await popup.confirm(RESTORE_CONFIRM_TEXT, RESTORE_CONFIRM_BUTTON))) return;
  try {
    const result = await contentPageService.restore(button.dataset.id);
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
    result = await contentPageService.restoreAll();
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
