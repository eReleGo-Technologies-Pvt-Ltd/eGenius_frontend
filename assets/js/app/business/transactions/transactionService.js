import { formatRupees } from '../../core/amountUtils.js';
import { pageUrl } from '../../core/config.js';
import { formatDisplayDate } from '../../core/dateUtils.js';
import { capitalizeWords } from '../../core/textUtils.js';
import { instituteApi } from '../../data/organization/instituteApi.js';
import { organizationApi } from '../../data/organization/organizationApi.js';
import { ledgerApi } from '../../data/transactions/ledgerApi.js';

// Transactions page (Blade: Transactions/transaction.blade.php, ledger part). Swagger: GET /organizations/etpl/search, GET /organizations/etpl/{id},
// GET /institutes/etpl/{id}, GET /transactions/etpl/ledger (LedgerEntry).

const TRANSACTION_PAGE = 'pages/transactions/transaction.html';
const VIEW_PAGE = 'pages/transactions/view-transaction.html';
const EDIT_PAGE = 'pages/transactions/edit-transaction.html';

// Blade transaction types in the view / edit links.
export const TRANSACTION_TYPE = Object.freeze({ PO_RECEIVED: 'poReceived', PAYMENT_RECEIVED: 'paymentReceived' });
const ENTRY_TYPE = Object.freeze({ PO_INSTALMENT: 'PO_INSTALMENT', PAYMENT: 'PAYMENT' });
const ATTACHMENT_FOUND = 'file_found';
const DOWNLOADABLE_URL = /^https?:\/\//i;
const ISO_DATE_PART = /^(\d{4}-\d{2}-\d{2})/;
const EMPTY_BALANCE = 0;

const text = (value) => (value === null || value === undefined ? '' : String(value));

// Link to the Transactions page (Laravel /etpl/transactions?id_organization=&id_institution=); an organization has an empty institution id.
export function ledgerPageUrl(organizationId, institutionId) {
  const url = new URL(pageUrl(TRANSACTION_PAGE));
  url.searchParams.set('id_organization', text(organizationId));
  url.searchParams.set('id_institution', text(institutionId));
  return url.href;
}

function transactionPageUrl(page, id, type) {
  const url = new URL(pageUrl(page));
  url.searchParams.set('id', id);
  url.searchParams.set('type', type);
  return url.href;
}

// View / Edit pages of one PO received or payment received (Blade: /etpl/transaction-details/{id}/{type}, /etpl/edit-transactions/{id}/{type}).
export const transactionViewUrl = (id, type) => transactionPageUrl(VIEW_PAGE, id, type);
export const transactionEditUrl = (id, type) => transactionPageUrl(EDIT_PAGE, id, type);

// A file address the page may open: only a web address (http / https).
export const downloadableUrl = (value) => (DOWNLOADABLE_URL.test(text(value)) ? text(value) : null);

// PO_INSTALMENT -> the PO (poReceived, poId); PAYMENT -> the payment (paymentReceived, paymentId).
function transactionOf(entry) {
  return entry.type === ENTRY_TYPE.PAYMENT
    ? { id: entry.paymentId, type: TRANSACTION_TYPE.PAYMENT_RECEIVED }
    : { id: entry.poId, type: TRANSACTION_TYPE.PO_RECEIVED };
}

// Blade: $ledgerDetail['formatedDate']->format('d-m-Y'); the API date-time starts with yyyy-MM-dd.
export function ledgerDate(dateTime) {
  const match = ISO_DATE_PART.exec(text(dateTime));
  return match ? formatDisplayDate(match[1]).replace(/\//g, '-') : text(dateTime);
}

// Download link only for a PO instalment whose PO has a file (attachmentStatus = file_found) and a web address.
const downloadUrlOf = (entry) => (entry.attachmentStatus === ATTACHMENT_FOUND && DOWNLOADABLE_URL.test(text(entry.attachment)) ? entry.attachment : null);

// LedgerEntry -> the texts of one ledger row (Blade columns Date, Remarks, PO Receives, Payment Received, TDS, Balance) and its action links.
export function toLedgerRow(entry) {
  const transaction = transactionOf(entry);
  return {
    date: ledgerDate(entry.date),
    remarks: text(entry.remarks),
    debit: formatRupees(entry.debit),
    credit: formatRupees(entry.credit),
    tds: formatRupees(entry.tds ?? 0),                  // Blade: tds ?? 0
    balance: formatRupees(entry.balance),
    viewUrl: transactionPageUrl(VIEW_PAGE, transaction.id, transaction.type),
    editUrl: transactionPageUrl(EDIT_PAGE, transaction.id, transaction.type),
    downloadUrl: downloadUrlOf(entry),
  };
}

const rowSearchText = (row) => [row.date, row.remarks, row.debit, row.credit, row.tds, row.balance].join(' ').toLowerCase();

// One page of the ledger (the API sends the whole ledger, so the table's search and paging are done here, as the Blade's DataTables did).
//   query = { page (0-based), size, search? } -> { content, totalElements, totalPages }
export function pageOfLedgerRows(rows, { page = 0, size, search = '' }) {
  const term = search.trim().toLowerCase();
  const matching = term ? rows.filter((row) => rowSearchText(row).includes(term)) : rows;
  return { content: matching.slice(page * size, (page + 1) * size), totalElements: matching.length, totalPages: Math.ceil(matching.length / size) };
}

export const transactionService = {
  // Search box: GET /organizations/etpl/search -> [{ label, value, organizationId, institutionId }] (institutionId empty for an organization).
  async searchOrganizations(term) {
    const hits = (await organizationApi.search(term)) || [];
    return hits.map((hit) => ({ label: text(hit.label), value: text(hit.label), organizationId: text(hit.organizationId), institutionId: text(hit.institutionId) }));
  },

  // Header names and ledger of the institution (or organization).
  //   -> { organizationName, institutionName ('' for an organization), balance, rows }
  // Laravel shows the names of the organization and, when there is one, the institution; the ledger of an organization alone is empty
  // (Swagger: empty while either id is missing), so it is not requested.
  async loadLedger(organizationId, institutionId) {
    const [organization, institution, ledger] = await Promise.all([
      organizationApi.get(organizationId),
      institutionId ? instituteApi.get(institutionId) : null,
      institutionId ? ledgerApi.institutionLedger(organizationId, institutionId) : null,
    ]);
    const entries = (ledger && ledger.entries) || [];
    return {
      organizationName: capitalizeWords(organization && organization.name),
      institutionName: capitalizeWords(institution && institution.name),
      balance: formatRupees((ledger && ledger.balance) ?? EMPTY_BALANCE),
      rows: entries.map(toLedgerRow),
    };
  },
};
