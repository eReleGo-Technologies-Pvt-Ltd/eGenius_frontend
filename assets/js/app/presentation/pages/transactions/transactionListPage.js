import { isKnownListType, listTypeConfig, pageOfListRows, transactionListService } from '../../../business/transactions/transactionListService.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

// Dashboard card lists (Blade: Transactions/transaction.blade.php, section of the {type}).
// The page holds two <template>s (the Blade's section, with and without the Back button) with the heading (listHeading), the badge (listBadge) and the table mount (listTable).
// Collection and consolidated lists also read ?month=yyyy-MM or ?allTime=true from the address.

const LIST_PAGE_SIZE = 10;                       // Blade: DataTables default page length
const DELETE_CONFIRM_TEXT = 'Yes, Delete it!';   // Blade: the confirm button of the delete popup
const ALL_TIME_VALUE = 'true';
const element = (id) => document.getElementById(id);

const params = new URLSearchParams(window.location.search);
const type = params.get('type');

function nameCell(className, cell) {
  return h('td', className, {}, h('a', '', { href: cell.href }, cell.text));
}

function valueCell(className, cell) {
  if (cell.href) return nameCell(className, cell);
  return h('td', className, {}, cell.badgeClass ? createElement('span', cell.badgeClass, cell.text) : cell.text);
}

// Blade Action icons in its order; each only when the row has what it needs (see transactionListService: the row's `actions`).
function actionCell({ viewUrl, ledgerUrl, editUrl, downloadUrl, deleteId }) {
  const cell = h('td', 'text-sm text-center');
  if (viewUrl) cell.appendChild(iconLink('', 'View', 'mdi-eye', { href: viewUrl }));
  cell.appendChild(iconLink(viewUrl ? 'ms-1' : '', 'View Ledger', 'mdi-book-open-variant', { href: ledgerUrl }));
  if (editUrl) cell.appendChild(iconLink('ms-1', 'Edit', 'mdi-pencil', { href: editUrl }));
  if (downloadUrl) cell.appendChild(iconLink('ms-1', 'Download', 'mdi-arrow-down-bold-circle', { href: downloadUrl, target: '_blank', rel: 'noopener' }));
  if (deleteId) cell.appendChild(iconLink('delete', 'Delete', 'mdi-delete', { href: '#', 'data-id': deleteId }));
  return cell;
}

function buildRow(columns) {
  return (row, serialNumber) => h('tr', '', {},
    createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
    columns.map((column) => valueCell(column.cellClass, row.cells[column.key])),
    actionCell(row.actions));
}

// Blade: .delete -> confirm, DELETE, the server's message, reload.
function enableDelete(mount) {
  mount.addEventListener('click', async (event) => {
    const link = event.target.closest('.delete');
    if (!link) return;
    event.preventDefault();
    if (!(await popup.confirmDelete(DELETE_CONFIRM_TEXT))) return;
    try {
      const result = await transactionListService.removePo(link.dataset.id);
      await popup.success((result && result.message) || 'PO deleted successfully.');
      window.location.reload();
    } catch (error) {
      reportError(error);
    }
  });
}

function showTable(mount, { tableId, columns, widths }, rows) {
  createDataTable({
    mount,
    columns: [
      { label: 'S.N.' },
      ...columns.map(({ key, label }) => ({ label, sortKey: key })),
      { label: 'Action', className: 'text-center' },
    ],
    columnWidths: widths,
    load: async (query) => pageOfListRows(rows, query),
    renderRow: buildRow(columns),
    searchPlaceholder: '',
    pageSize: LIST_PAGE_SIZE,
    onError: reportError,
  }).reload();
  mount.querySelector('table').id = tableId;
}

async function showList() {
  const config = listTypeConfig(type);
  const template = element(config.hasBackButton ? 'listWithBackTemplate' : 'listTemplate');
  element('listContent').appendChild(template.content.cloneNode(true));
  element('listHeading').textContent = config.header;
  const mount = element('listTable');
  enableDelete(mount);
  if (config.hasBackButton) element('back_btn').addEventListener('click', () => window.history.back());
  try {
    const { rows, badge } = await transactionListService.load(type, {
      month: params.get('month') || undefined,
      allTime: params.get('allTime') === ALL_TIME_VALUE,
    });
    element('listBadge').textContent = badge;
    showTable(mount, config, rows);
  } catch (error) {
    reportError(error);
  }
}

// An unknown or missing type shows no section (the Blade's @if chain).
if (isKnownListType(type)) showList();
