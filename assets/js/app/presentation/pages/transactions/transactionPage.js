import { poReceivedService } from '../../../business/transactions/poReceivedService.js';
import { pageOfLedgerRows, transactionService } from '../../../business/transactions/transactionService.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { saveTableAsXlsx } from '../../components/fileDownload.js';
import { enableLedgerSearch } from '../../components/ledgerSearch.js';
import { reportError } from '../../components/reportError.js';
import { prepareNewPaymentForm, prepareNewPoForm, submitPaymentForm, submitPoForm } from './transactionForm.js';

const NAME_SEPARATOR = ' | ';
const LEDGER_TABLE_ID = 'organizationInstitutionLedger';
const LEDGER_PAGE_SIZE = 25;                      // Blade: pageLength 25
const BALANCE_BADGE_PREFIX = 'To be collected: ';
const SEARCH_PLACEHOLDER = '';
const LEDGER_EXPORT_COLUMNS = [1, 2, 3, 4, 5, 6];          // Blade: columnsToExport (Date ... Balance; not S.N. and Action)
const LEDGER_EXPORT_FILE = 'organizationInstitutionLedger.xlsx';
const RADIO_PAYMENT_RECEIVED = 'option1';                  // Blade: value of #inlineRadio1 / #inlineRadio2
const RADIO_PO_RECEIVED = 'option2';
const HIDDEN_CLASS = 'd-none';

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
let ledgerTable = null;

function showLedgerTable(rows) {
  const mount = element('ledgerTableMount');
  ledgerTable = createDataTable({
    mount,
    columns: [{ label: 'S.N.' }, { label: 'Date' }, { label: 'Remarks' }, { label: 'PO Receives' }, { label: 'Payment Received' }, { label: 'TDS' }, { label: 'Balance' }, { label: 'Action', className: 'text-center' }],
    load: async (query) => pageOfLedgerRows(rows, query),
    renderRow: buildLedgerRow,
    searchPlaceholder: SEARCH_PLACEHOLDER,
    pageSize: LEDGER_PAGE_SIZE,
    onError: reportError,
  });
  ledgerTable.reload();
  mount.querySelector('table').id = LEDGER_TABLE_ID;
}

// Blade: #export builds organizationInstitutionLedger.xlsx in the browser (ExcelJS) from every row of the table, whatever the search and page.
element('export').addEventListener('click', async (event) => {
  event.preventDefault();
  if (!ledgerTable) return;
  try {
    await saveTableAsXlsx(ledgerTable, LEDGER_EXPORT_COLUMNS, LEDGER_EXPORT_FILE);
  } catch (error) {
    reportError(error);
  }
});

// ----- add forms (Payment Received / PO Received) -----
// Blade: the radio pair shows #payment_received or #po_received.
function wireRadioPair() {
  document.querySelectorAll('input[type="radio"][name="inlineRadioOptions"]').forEach((radio) => radio.addEventListener('change', () => {
    if (!radio.checked) return;
    element('payment_received').classList.toggle(HIDDEN_CLASS, radio.value !== RADIO_PAYMENT_RECEIVED);
    element('po_received').classList.toggle(HIDDEN_CLASS, radio.value !== RADIO_PO_RECEIVED);
  }));
}

async function loadModuleOptions() {
  try {
    return await poReceivedService.moduleOptions();
  } catch (error) {
    reportError(error);                                     // the form stays usable for ERP
    return [];
  }
}

async function showAddForms(organizationId, institutionId) {
  const target = { organizationId, institutionId };
  [element('paymentReceivedForm'), element('poReceivedForm')].forEach((form) => {
    form.elements.id_organization.value = organizationId;
    form.elements.id_institution.value = institutionId;
  });
  wireRadioPair();
  const paymentForm = element('paymentReceivedForm');
  prepareNewPaymentForm(paymentForm);
  paymentForm.addEventListener('submit', (event) => { event.preventDefault(); submitPaymentForm(paymentForm, target); });
  const poForm = element('poReceivedForm');
  poForm.addEventListener('submit', (event) => { event.preventDefault(); submitPoForm(poForm, target); });
  prepareNewPoForm(poForm, await loadModuleOptions());
}

// The create API needs an institute: for an organization alone there are no add forms (the Laravel page would show them).
function removeAddForms() {
  element('inlineRadio1').closest('.row').remove();
  element('payment_received').remove();
  element('po_received').remove();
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
  const organizationId = params.get('id_organization');
  const institutionId = params.get('id_institution');
  showLedger(organizationId, institutionId);
  if (institutionId) showAddForms(organizationId, institutionId);
  else removeAddForms();
} else {
  element('ledgerSection').remove();
}
