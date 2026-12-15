import { isKnownListType, listTypeConfig, pageOfListRows, transactionListService } from '../../../business/transactions/transactionListService.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { reportError } from '../../components/reportError.js';

// Dashboard total lists (Blade: Transactions/transaction.blade.php, section of the {type}).
// The page holds one <template> per type (`<type>Template`) with the card, the badge (`<type>Badge`) and the table mount (`<type>Table`).

const LIST_PAGE_SIZE = 10;                       // Blade: DataTables default page length
const element = (id) => document.getElementById(id);

const type = new URLSearchParams(window.location.search).get('type');

// The Action column stays (the Blade always shows it) but holds no link: the Swagger rows have no ids for the View / Ledger / Edit / Delete links.
const actionCell = () => h('td', 'text-sm text-center');

function buildRow(columns) {
  return (row, serialNumber) => h('tr', '', {},
    createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
    columns.map((column) => createElement('td', column.cellClass, row[column.key].text)),
    actionCell());
}

function showTable(mount, { tableId, columns }, rows) {
  createDataTable({
    mount,
    columns: [
      { label: 'S.N.' },
      ...columns.map(({ key, label }) => ({ label, sortKey: key })),
      { label: 'Action', className: 'text-center' },
    ],
    load: async (query) => pageOfListRows(rows, query),
    renderRow: buildRow(columns),
    searchPlaceholder: '',
    pageSize: LIST_PAGE_SIZE,
    onError: reportError,
  }).reload();
  mount.querySelector('table').id = tableId;
}

async function showList() {
  const template = element(`${type}Template`);
  element('listContent').appendChild(template.content.cloneNode(true));
  try {
    const { rows, badge } = await transactionListService.load(type);
    element(`${type}Badge`).textContent = badge;
    showTable(element(`${type}Table`), listTypeConfig(type), rows);
  } catch (error) {
    reportError(error);
  }
}

// An unknown or missing type shows no section (the Blade's @if chain).
if (isKnownListType(type)) showList();
