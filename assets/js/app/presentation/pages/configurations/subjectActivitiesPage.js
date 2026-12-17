import { subjectActivityService } from '../../../business/configurations/subjectActivityService.js';
import { pageUrl } from '../../../core/config.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { iconLink } from '../../components/actionIcons.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

const tableMount = document.getElementById('subjectActivityTable');

function buildActionCell(item) {
  const cell = h('td', 'text-sm text-center');
  // Swagger: each row carries the actions the user may perform; when the list is absent, allow all.
  const isAllowed = (action) => !Array.isArray(item.actions) || item.actions.includes(action);
  if (isAllowed('view')) cell.appendChild(iconLink('', 'View', 'mdi-eye', { href: pageUrl(`pages/configurations/edit-subject-activity.html?subject=${encodeURIComponent(item.subjectId)}`) }));
  if (isAllowed('delete')) cell.appendChild(iconLink('ms-1 delete', 'Delete', 'mdi-delete', { href: '#', 'data-id': item.subjectId }));
  return cell;
}

const buildRow = (item, serialNumber) => h('tr', '', {},
  createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
  createElement('td', 'text-sm font-weight-normal text-wrap', item.subjectName || ''),
  buildActionCell(item));

const subjectTable = createDataTable({
  mount: tableMount,
  columns: [
    { label: 'S.N.' },
    { label: 'Subject Name', sortKey: 'subjectName' },       // TODO(UNVERIFIED): confirm the sortable field names with the Java team
    { label: 'Action', className: 'text-center' },
  ],
  columnWidths: [5, 80, 15],                           // the Blade's column widths
  load: (query) => subjectActivityService.list(query),
  renderRow: buildRow,
  searchPlaceholder: 'Subject',
  emptyText: 'No subject activities found.',
  onError: reportError,
});

// Delete all activities of a subject
tableMount.addEventListener('click', async (event) => {
  const button = event.target.closest('.delete');
  if (!button) return;
  event.preventDefault();
  if (!(await popup.confirmDelete())) return;
  try {
    const result = await subjectActivityService.remove(button.dataset.id);
    subjectTable.reload();
    await popup.success((result && result.message) || 'Subject activities deleted successfully.');
  } catch (error) {
    reportError(error);
  }
});

subjectTable.reload();
