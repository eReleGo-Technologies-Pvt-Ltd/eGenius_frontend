import { pageUrl } from '../../../core/config.js';
import { capitalizeFirst } from '../../../core/textUtils.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

const CELL_CLASS = 'text-sm font-weight-normal';
const WRAP_CLASS = `${CELL_CLASS} text-wrap`;

// List page of the template modules (SMS, email, dynamic): a table with View and Delete icons.
//   initTemplateList({ service, mountId, noun: 'SMS template', viewPage: 'pages/templates/edit-sms-template.html', columns: [{ label, sortKey, text: (item) => '', wrap: true }] })
// A column may set node(item) (the element shown in the cell, e.g. a badge) and cellClass (instead of the usual cell classes); actionNodes(item) adds more
// icons / switches to the Action cell; withActions: false leaves the Action column out (the deleted-records list). Returns { reload }.
export function initTemplateList({ service, mountId, noun, viewPage, columns, actionNodes = () => [], withActions = true, columnWidths = null, inMemory = false }) {
  const tableMount = document.getElementById(mountId);

  function buildActionCell(item) {
    const cell = h('td', 'text-sm text-center');
    // Swagger: each row carries the actions the user may perform; when the list is absent, allow all.
    const isAllowed = (action) => !Array.isArray(item.actions) || item.actions.includes(action);
    if (isAllowed('view')) cell.appendChild(iconLink('', 'View', 'mdi-eye', { href: pageUrl(`${viewPage}?id=${encodeURIComponent(item.id)}`) }));
    if (isAllowed('delete')) cell.appendChild(iconLink('ms-1 delete', 'Delete', 'mdi-delete', { href: '#', 'data-id': item.id }));
    cell.append(...actionNodes(item));
    return cell;
  }

  function buildValueCell(item, { text, wrap, node, cellClass }) {
    const className = cellClass !== undefined ? cellClass : (wrap ? WRAP_CLASS : CELL_CLASS);
    return node ? h('td', className, {}, node(item)) : createElement('td', className, text(item) || '');
  }

  const buildRow = (item, serialNumber) => h('tr', '', {},
    createElement('td', CELL_CLASS, String(serialNumber)),
    columns.map((column) => buildValueCell(item, column)),
    withActions ? buildActionCell(item) : null);

  const table = createDataTable({
    mount: tableMount,
    columnWidths,
    inMemory,
    columns: [{ label: 'S.N.' }, ...columns.map(({ label, sortKey, text, sortValue }) => ({ label, sortKey, value: text, sortValue })), ...(withActions ? [{ label: 'Action', className: 'text-center' }] : [])],
    load: (query) => service.list(query),
    renderRow: buildRow,
    searchPlaceholder: noun,
    emptyText: `No ${noun}s found.`,
    onError: reportError,
  });

  tableMount.addEventListener('click', async (event) => {
    const button = event.target.closest('.delete');
    if (!button) return;
    event.preventDefault();
    if (!(await popup.confirmDelete())) return;
    try {
      const result = await service.remove(button.dataset.id);
      table.reload();
      await popup.success((result && result.message) || `${capitalizeFirst(noun)} deleted successfully.`);
    } catch (error) {
      reportError(error);
    }
  });

  table.reload();
  return { reload: () => table.reload() };
}
