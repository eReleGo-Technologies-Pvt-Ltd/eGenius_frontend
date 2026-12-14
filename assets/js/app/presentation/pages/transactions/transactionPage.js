import { pageOfLedgerRows, transactionService } from '../../../business/transactions/transactionService.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { enableLedgerSearch } from '../../components/ledgerSearch.js';
import { reportError } from '../../components/reportError.js';

const NAME_SEPARATOR = ' | ';
const LEDGER_TABLE_ID = 'organizationInstitutionLedger';
const LEDGER_PAGE_SIZE = 25;                      // Blade: pageLength 25
const BALANCE_BADGE_PREFIX = 'To be collected: ';
const SEARCH_PLACEHOLDER = '';

const element = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);

// ----- search box -----
enableLedgerSearch(element('autocomplete'), element('id_organization'), element('id_institution'));
element('searchData').addEventListener('submit', (event) => event.preventDefault());     // a choice in the list opens the page; Enter alone does nothing

// ----- ledger rows -----
const amountCell = (value) => createElement('td', 'text-sm font-weight-normal text-end', value);

function actionCell(row) {
  const cell = h('td', 'text-sm text-center');
  cell.appendChild(iconLink('', 'View', 'mdi-eye', { href: row.viewUrl }));
  cell.appendChild(iconLink('ms-1', 'Edit', 'mdi-pencil', { href: row.editUrl }));
  if (row.downloadUrl) cell.appendChild(iconLink('ms-1', 'Download', 'mdi-arrow-down-bold-circle', { href: row.downloadUrl, target: '_blank', rel: 'noopener' }));
  return cell;
}

const buildLedgerRow = (row, serialNumber) => h('tr', '', {},
  createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
  createElement('td', 'text-sm font-weight-normal', row.date),
  createElement('td', 'text-sm font-weight-normal text-wrap', row.remarks),
  amountCell(row.debit),
  amountCell(row.credit),
  amountCell(row.tds),
  amountCell(row.balance),
  actionCell(row));

// The API sends the whole ledger once; the table pages and searches it here.
function showLedgerTable(rows) {
  const mount = element('ledgerTableMount');
  createDataTable({
    mount,
    columns: [{ label: 'S.N.' }, { label: 'Date' }, { label: 'Remarks' }, { label: 'PO Receives' }, { label: 'Payment Received' }, { label: 'TDS' }, { label: 'Balance' }, { label: 'Action', className: 'text-center' }],
    load: async (query) => pageOfLedgerRows(rows, query),
    renderRow: buildLedgerRow,
    searchPlaceholder: SEARCH_PLACEHOLDER,
    pageSize: LEDGER_PAGE_SIZE,
    onError: reportError,
  }).reload();
  mount.querySelector('table').id = LEDGER_TABLE_ID;
}

// ----- page -----
async function showLedger(organizationId, institutionId) {
  try {
    const ledger = await transactionService.loadLedger(organizationId, institutionId);
    const names = ledger.institutionName ? [ledger.organizationName, ledger.institutionName] : [ledger.organizationName];
    element('organizationInstitutionName').textContent = names.join(NAME_SEPARATOR);
    element('ledgerTitle').textContent = `Ledger of ${ledger.institutionName || ledger.organizationName}`;
    element('balanceBadge').textContent = `${BALANCE_BADGE_PREFIX}${ledger.balance}`;
    showLedgerTable(ledger.rows);
  } catch (error) {
    element('ledgerSection').hidden = true;
    reportError(error);
  }
}

// Blade: the header and the ledger exist only when the address has both id_organization and id_institution (the institution may be empty).
if (params.has('id_organization') && params.has('id_institution') && params.get('id_organization')) {
  showLedger(params.get('id_organization'), params.get('id_institution'));
} else {
  element('ledgerSection').remove();
}
