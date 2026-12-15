import { formatRupees } from '../../core/amountUtils.js';
import { ucwords } from '../../core/textUtils.js';
import { paymentCollectionTotalsApi } from '../../data/transactions/paymentCollectionTotalsApi.js';
import { ledgerDate } from './transactionService.js';

// Dashboard total lists (Blade: Transactions/transaction.blade.php, {type} = totalPoAmount | totalReceivedAmount | totalPendingAmount).
// Swagger mapping decided by the product owner: invoice = Laravel PO received, payment collection = Laravel payment received.

export const TRANSACTION_LIST_TYPE = Object.freeze({
  TOTAL_PO_AMOUNT: 'totalPoAmount',
  TOTAL_RECEIVED_AMOUNT: 'totalReceivedAmount',
  TOTAL_PENDING_AMOUNT: 'totalPendingAmount',
});

const MONEY_OPTIONS = { locale: 'en-IN' };       // Blade: Helper::formatAmountAsIndianRupees, shown with Indian grouping like the dashboard
const MISSING_NAME_TEXT = '-';                   // Blade: '-' when the organization / institution is not found
const PENDING_BADGE_PREFIX = 'To be collected: ';

const text = (value) => (value === null || value === undefined ? '' : String(value));
const name = (value) => ucwords(text(value) || MISSING_NAME_TEXT);
const money = (value) => formatRupees(value, MONEY_OPTIONS);
const sumOf = (rows, field) => rows.reduce((sum, row) => sum + (Number(row[field]) || 0), 0);

// A column is { key, label, cellClass }: key picks the value of the row; every key is sortable (the Blade orders all but S.N. and Action).
const NAME_CELL = 'text-sm font-weight-normal text-wrap';
const TEXT_CELL = 'text-sm font-weight-normal';
const AMOUNT_CELL = 'text-sm font-weight-normal text-end';
const ORGANIZATION = { key: 'organization', label: 'Organization', cellClass: NAME_CELL };
const INSTITUTION = { key: 'institution', label: 'Institution', cellClass: NAME_CELL };

// Per type: the table id, the columns, the API call, the row (shown text + sort value per column) and the badge.
const LIST_TYPES = {
  [TRANSACTION_LIST_TYPE.TOTAL_PO_AMOUNT]: {
    tableId: 'totalPoAmountTbl',
    // The PO Date column is left out: InvoiceTotalRow has no date.
    columns: [ORGANIZATION, INSTITUTION, { key: 'poAmount', label: 'PO Receives', cellClass: AMOUNT_CELL }],
    fetch: () => paymentCollectionTotalsApi.invoiceTotals(),
    toRow: (row) => ({
      organization: { text: name(row.organizationName) },
      institution: { text: name(row.institutionName) },
      poAmount: { text: money(row.totalAmount), sort: Number(row.totalAmount) || 0 },
    }),
    badgeOf: (rows) => money(sumOf(rows, 'totalAmount')),
  },
  [TRANSACTION_LIST_TYPE.TOTAL_RECEIVED_AMOUNT]: {
    tableId: 'totalReceivedAmountTbl',
    columns: [ORGANIZATION, INSTITUTION, { key: 'paidDate', label: 'Paid Date', cellClass: TEXT_CELL }, { key: 'paidAmount', label: 'Payment Received', cellClass: AMOUNT_CELL }],
    fetch: () => paymentCollectionTotalsApi.collectionTotals(),
    toRow: (row) => ({
      organization: { text: name(row.organizationName) },
      institution: { text: name(row.institutionName) },
      paidDate: { text: ledgerDate(row.collectedDate), sort: text(row.collectedDate) },       // Blade: format('d-m-Y'); yyyy-MM-dd sorts as a date
      paidAmount: { text: money(row.collectedAmount), sort: Number(row.collectedAmount) || 0 },
    }),
    badgeOf: (rows) => money(sumOf(rows, 'collectedAmount')),
  },
  [TRANSACTION_LIST_TYPE.TOTAL_PENDING_AMOUNT]: {
    tableId: 'totalPendingAmountTbl',
    columns: [
      ORGANIZATION,
      INSTITUTION,
      { key: 'poAmount', label: 'PO Receives', cellClass: AMOUNT_CELL },
      { key: 'paidAmount', label: 'Payment Received', cellClass: AMOUNT_CELL },
      { key: 'pendingAmount', label: 'Pending Amount', cellClass: AMOUNT_CELL },
    ],
    fetch: () => paymentCollectionTotalsApi.pendingTotals(),
    toRow: (row) => ({
      organization: { text: name(row.organizationName) },
      institution: { text: name(row.institutionName) },
      poAmount: { text: money(row.totalInvoiceAmount), sort: Number(row.totalInvoiceAmount) || 0 },
      paidAmount: { text: money(row.collectedAmount), sort: Number(row.collectedAmount) || 0 },
      pendingAmount: { text: money(row.pendingAmount), sort: Number(row.pendingAmount) || 0 },
    }),
    badgeOf: (rows) => `${PENDING_BADGE_PREFIX}${money(sumOf(rows, 'pendingAmount'))}`,
  },
};

// An unknown or missing type has no list (the Blade shows no section).
export const isKnownListType = (type) => Object.prototype.hasOwnProperty.call(LIST_TYPES, type);
export const listTypeConfig = (type) => (isKnownListType(type) ? { tableId: LIST_TYPES[type].tableId, columns: LIST_TYPES[type].columns } : null);

// One page of the list (the API sends every row, so the table's search, order and paging are done here, as the Blade's DataTables did).
//   query = { page (0-based), size, search?, sort?: 'key,asc' | 'key,desc' } -> { content, totalElements, totalPages }
export function pageOfListRows(rows, { page = 0, size, search = '', sort = '' }) {
  const term = search.trim().toLowerCase();
  let matching = term ? rows.filter((row) => Object.values(row).some((cell) => cell.text.toLowerCase().includes(term))) : [...rows];
  const [sortKey, direction] = sort.split(',');
  if (sortKey) {
    const sortValue = (row) => (row[sortKey] && row[sortKey].sort !== undefined ? row[sortKey].sort : row[sortKey] ? row[sortKey].text.toLowerCase() : '');
    matching.sort((first, second) => (sortValue(first) < sortValue(second) ? -1 : sortValue(first) > sortValue(second) ? 1 : 0));
    if (direction === 'desc') matching = matching.reverse();
  }
  return { content: matching.slice(page * size, (page + 1) * size), totalElements: matching.length, totalPages: Math.ceil(matching.length / size) };
}

export const transactionListService = {
  // -> { rows: [{ [column key]: { text, sort? } }], badge } for a known type.
  async load(type) {
    const list = LIST_TYPES[type];
    const apiRows = (await list.fetch()) || [];
    return { rows: apiRows.map(list.toRow), badge: list.badgeOf(apiRows) };
  },
};
