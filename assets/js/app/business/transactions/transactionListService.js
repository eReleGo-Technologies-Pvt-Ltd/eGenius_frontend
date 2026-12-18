import { formatRupees } from '../../core/amountUtils.js';
import { ucwords } from '../../core/textUtils.js';
import { dashboardApi } from '../../data/dashboard/dashboardApi.js';
import { dashboardService } from '../dashboard/dashboardService.js';
import { poReceivedService } from './poReceivedService.js';
import { downloadableUrl, ledgerDate, ledgerPageUrl, TRANSACTION_TYPE, transactionEditUrl, transactionViewUrl } from './transactionService.js';

// Dashboard card lists (Blade: Transactions/transaction.blade.php, one section per {type}; header = TransactionsController::indexDetails).
// Swagger: GET /v1/dashboard/etpl/po-amounts | received-amounts | pending-amounts | overdue-amounts | collection-amounts | consolidated-amounts,
// each { grandTotal, rows }. The server answers 403 without the "transactions" view permission; the page shows the server message.

// Query values exactly as the Swagger lists them.
export const AMOUNT_PERIOD = Object.freeze({ THIS_MONTH: 'THIS_MONTH', LAST_MONTH: 'LAST_MONTH', FINANCIAL_YEAR: 'FINANCIAL_YEAR', OVERALL: 'OVERALL' });
export const AMOUNT_STATUS = Object.freeze({ ACTIVE: 'ACTIVE', INACTIVE: 'INACTIVE' });
export const OVERDUE_RANGE = Object.freeze({ LAST_30_DAYS: 'LAST_30_DAYS', DAYS_31_TO_90: 'DAYS_31_TO_90', DAYS_91_TO_180: 'DAYS_91_TO_180', BEYOND_180_DAYS: 'BEYOND_180_DAYS' });
export const PAYMENT_KIND = Object.freeze({ COLLECTION: 'COLLECTION', RENEWAL: 'RENEWAL' });

const MONEY_OPTIONS = { locale: 'en-IN' };       // Blade: Helper::formatAmountAsIndianRupees, shown with Indian grouping like the dashboard
const MISSING_NAME_TEXT = '-';                   // Blade: '-' when the organization / institution is not found
const PENDING_BADGE_PREFIX = 'To be collected: ';
const EMPTY_TOTAL_TEXT = '0';                    // Blade: grandTotal '' -> 0
const COLLECTION_BADGE_CLASS = 'badge badge-pill badge-soft-primary fs-12';   // Blade: the Type column of the collection list
const RENEWAL_BADGE_CLASS = 'badge badge-pill badge-soft-info fs-12';

const text = (value) => (value === null || value === undefined ? '' : String(value));
const name = (value) => ucwords(text(value) || MISSING_NAME_TEXT);
const money = (value) => formatRupees(value, MONEY_OPTIONS);
const amountCell = (value) => ({ text: money(value), sort: Number(value) || 0 });
const dateCell = (value) => ({ text: ledgerDate(value), sort: text(value) });      // Blade: format('d-m-Y'); yyyy-MM-dd sorts as a date

// A column is { key, label, cellClass }: key picks the value of the row; every key is sortable (the Blade orders all but S.N. and Action).
const NAME_CELL = 'text-sm font-weight-normal text-wrap';
const TEXT_CELL = 'text-sm font-weight-normal';
const AMOUNT_CELL = 'text-sm font-weight-normal text-end';
const ORGANIZATION = { key: 'organization', label: 'Organization', cellClass: NAME_CELL };
const INSTITUTION = { key: 'institution', label: 'Institution', cellClass: NAME_CELL };

// Blade: the organization name links to /etpl/organization/{organizationId}/{organizationId}, the institution name to /etpl/organization/{organizationId}/{institutionId}.
const nameCells = (row) => ({
  organization: { text: name(row.organization), href: dashboardService.institutionPageUrl(row.organizationId, row.organizationId) },
  institution: { text: name(row.institution), href: dashboardService.institutionPageUrl(row.organizationId, row.institutionId) },
});

// The Action icons of a row (Blade order: View, View Ledger, Edit, Download, Delete). A row only gets the icons its fields allow.
//   { viewUrl?, ledgerUrl, editUrl?, downloadUrl?, deleteId? }
const ledgerActions = (row) => ({ ledgerUrl: ledgerPageUrl(row.organizationId, row.institutionId) });

// po-amounts: id = the PO id, so View / Edit / Delete work (GET / PUT / DELETE /v1/po-received/etpl/{id}).
const poActions = (row) => ({
  viewUrl: transactionViewUrl(row.id, TRANSACTION_TYPE.PO_RECEIVED),
  ...ledgerActions(row),
  editUrl: transactionEditUrl(row.id, TRANSACTION_TYPE.PO_RECEIVED),
  downloadUrl: downloadableUrl(row.attachmentUrl),
  deleteId: row.id,
});

const poRow = (row) => ({
  cells: { ...nameCells(row), poDate: dateCell(row.poDate), amount: amountCell(row.amount) },
  actions: poActions(row),
});
const PO_COLUMNS = [ORGANIZATION, INSTITUTION, { key: 'poDate', label: 'PO Date', cellClass: TEXT_CELL }, { key: 'amount', label: 'PO Receives', cellClass: AMOUNT_CELL }];
const PO_WIDTHS = [5, 25, 25, 15, 15, 15];

// received-amounts / collection-amounts: the Swagger does not say the id is a payment id, so only View Ledger is built (View / Edit / Delete need confirmation).
const receivedRow = (row) => ({
  cells: { ...nameCells(row), paidDate: dateCell(row.paidDate), amount: amountCell(row.amount) },
  actions: ledgerActions(row),
});
const receivedColumns = (amountLabel) => [ORGANIZATION, INSTITUTION, { key: 'paidDate', label: 'Paid Date', cellClass: TEXT_CELL }, { key: 'amount', label: amountLabel, cellClass: AMOUNT_CELL }];
const RECEIVED_WIDTHS = [5, 25, 25, 15, 15, 15];

// Blade: the Type column of the collection list is a badge, Collection or Renewal.
const collectionRow = (row) => {
  const isCollection = row.paymentFor === PAYMENT_KIND.COLLECTION;
  return {
    cells: { ...receivedRow(row).cells, paymentFor: { text: isCollection ? 'Collection' : 'Renewal', sort: text(row.paymentFor), badgeClass: isCollection ? COLLECTION_BADGE_CLASS : RENEWAL_BADGE_CLASS } },
    actions: ledgerActions(row),
  };
};
const COLLECTION_COLUMNS = [...receivedColumns('Payment Received'), { key: 'paymentFor', label: 'Type', cellClass: TEXT_CELL }];
const COLLECTION_WIDTHS = [5, 20, 20, 15, 15, 10, 15];

const pendingRow = (row) => ({
  cells: { ...nameCells(row), poAmount: amountCell(row.poAmount), receivedAmount: amountCell(row.receivedAmount), pendingAmount: amountCell(row.pendingAmount) },
  actions: ledgerActions(row),
});
const PENDING_COLUMNS = [
  ORGANIZATION,
  INSTITUTION,
  { key: 'poAmount', label: 'PO Receives', cellClass: AMOUNT_CELL },
  { key: 'receivedAmount', label: 'Payment Received', cellClass: AMOUNT_CELL },
  { key: 'pendingAmount', label: 'Pending Amount', cellClass: AMOUNT_CELL },
];
const PENDING_WIDTHS = [5, 20, 20, 15, 15, 15, 10];

// Blade: Ageing = "{n} days".
const overdueRow = (row) => ({
  cells: {
    ...nameCells(row),
    dueDate: dateCell(row.dueDate),
    dueAmount: amountCell(row.dueAmount),
    ageingDays: { text: `${text(row.ageingDays)} days`, sort: Number(row.ageingDays) || 0 },
  },
  actions: ledgerActions(row),
});
const OVERDUE_COLUMNS = [
  ORGANIZATION,
  INSTITUTION,
  { key: 'dueDate', label: 'Since Due', cellClass: TEXT_CELL },
  { key: 'dueAmount', label: 'Overdue', cellClass: AMOUNT_CELL },
  { key: 'ageingDays', label: 'Ageing', cellClass: TEXT_CELL },
];
const OVERDUE_WIDTHS = [5, 20, 20, 10, 15, 15, 15];

const consolidatedRow = (row) => ({
  cells: { ...nameCells(row), collectionAmount: amountCell(row.collectionAmount), renewalAmount: amountCell(row.renewalAmount), consolidatedAmount: amountCell(row.consolidatedAmount) },
  actions: ledgerActions(row),
});
const CONSOLIDATED_COLUMNS = [
  ORGANIZATION,
  INSTITUTION,
  { key: 'collectionAmount', label: 'Total Collection', cellClass: AMOUNT_CELL },
  { key: 'renewalAmount', label: 'Total Renewal', cellClass: AMOUNT_CELL },
  { key: 'consolidatedAmount', label: 'Total Consolidated', cellClass: AMOUNT_CELL },
];
const CONSOLIDATED_WIDTHS = [5, 20, 20, 15, 15, 15, 10];

// The month of the collection lists comes from the page address (?month=yyyy-MM or ?allTime=true); neither: the server's default, this month (Blade: date('Y-m')).
const monthQuery = ({ month, allTime } = {}) => {
  if (allTime) return { allTime: true };
  return month ? { month } : {};
};

// Per type: header (Blade $header), table id, columns, widths, the API call, the row shape, the badge prefix and the Back button of the collection lists.
const poList = (header, tableId, params) => ({ header, tableId, columns: PO_COLUMNS, widths: PO_WIDTHS, fetch: () => dashboardApi.poAmounts(params), toRow: poRow });
const receivedList = (header, tableId, amountLabel, params) => ({ header, tableId, columns: receivedColumns(amountLabel), widths: RECEIVED_WIDTHS, fetch: () => dashboardApi.receivedAmounts(params), toRow: receivedRow });
const pendingList = (status) => ({
  header: 'Total Pending Amount List', tableId: 'totalPendingAmountTbl', columns: PENDING_COLUMNS, widths: PENDING_WIDTHS, badgePrefix: PENDING_BADGE_PREFIX,
  fetch: () => dashboardApi.pendingAmounts({ status }), toRow: pendingRow,
});
const overdueList = (header, range) => ({ header, tableId: 'overdueTbl', columns: OVERDUE_COLUMNS, widths: OVERDUE_WIDTHS, fetch: () => dashboardApi.overdueAmounts({ range }), toRow: overdueRow });
const collectionList = (header, kind) => ({
  header, tableId: 'paymentCollectionTbl', columns: COLLECTION_COLUMNS, widths: COLLECTION_WIDTHS, hasBackButton: true,
  fetch: (query) => dashboardApi.collectionAmounts({ kind, ...monthQuery(query) }), toRow: collectionRow,
});

const ACTIVE_OVERALL = { period: AMOUNT_PERIOD.OVERALL, status: AMOUNT_STATUS.ACTIVE };
const INACTIVE_OVERALL = { period: AMOUNT_PERIOD.OVERALL, status: AMOUNT_STATUS.INACTIVE };

const LIST_TYPES = {
  totalPoAmount: poList('Total PO Amount List', 'totalPoAmountTbl', ACTIVE_OVERALL),
  totalReceivedAmount: receivedList('Total Received Amount List', 'totalReceivedAmountTbl', 'Payment Received', ACTIVE_OVERALL),
  totalPendingAmount: pendingList(AMOUNT_STATUS.ACTIVE),
  inactiveTotalPoAmount: poList('Total PO Amount List', 'totalPoAmountTbl', INACTIVE_OVERALL),
  inactiveTotalReceivedAmount: receivedList('Total Received Amount List', 'totalReceivedAmountTbl', 'Payment Received', INACTIVE_OVERALL),
  inactiveTotalPendingAmount: pendingList(AMOUNT_STATUS.INACTIVE),
  thisMonthTotalPoAmount: poList('This Month PO Amount List', 'POReceivedTbl', { period: AMOUNT_PERIOD.THIS_MONTH }),
  lastMonthTotalPoAmount: poList('Last Month PO Amount List', 'POReceivedTbl', { period: AMOUNT_PERIOD.LAST_MONTH }),
  financialYearTotalPoAmount: poList('This Financial Year PO Amount List', 'POReceivedTbl', { period: AMOUNT_PERIOD.FINANCIAL_YEAR }),
  overallTotalPoAmount: poList('Overall PO Amount List', 'POReceivedTbl', { period: AMOUNT_PERIOD.OVERALL }),
  thisMonthTotalPaymentReceived: receivedList('This Month Payment Received List', 'paymentReceivedTbl', 'Payment Receives', { period: AMOUNT_PERIOD.THIS_MONTH }),
  lastMonthTotalPaymentReceived: receivedList('Last Month Payment Received List', 'paymentReceivedTbl', 'Payment Receives', { period: AMOUNT_PERIOD.LAST_MONTH }),
  financialYearTotalPaymentReceived: receivedList('This Financial Year Payment Received List', 'paymentReceivedTbl', 'Payment Receives', { period: AMOUNT_PERIOD.FINANCIAL_YEAR }),
  overallTotalPaymentReceived: receivedList('Overall Payment Received List', 'paymentReceivedTbl', 'Payment Receives', { period: AMOUNT_PERIOD.OVERALL }),
  overdueForLastThirtyDays: overdueList('Last 30 Days Overdue List', OVERDUE_RANGE.LAST_30_DAYS),
  overdueForLastNinetyDays: overdueList('Last 31 to 91 Days Overdue List', OVERDUE_RANGE.DAYS_31_TO_90),          // header copied as the Laravel has it (91, not 90)
  overdueForLastOneHundredEightyDays: overdueList('Last 91 to 180 Days Overdue List', OVERDUE_RANGE.DAYS_91_TO_180),
  overdueForBeyondOneHundredEightyDays: overdueList('Beyond 180 Days Overdue List', OVERDUE_RANGE.BEYOND_180_DAYS),
  totalPaymentCollection: collectionList('Total Collection List', PAYMENT_KIND.COLLECTION),
  totalPaymentRenewal: collectionList('Total Renewal List', PAYMENT_KIND.RENEWAL),
  totalPaymentConsolidated: {
    header: 'Total Consolidated List', tableId: 'paymentConsolidatedTbl', columns: CONSOLIDATED_COLUMNS, widths: CONSOLIDATED_WIDTHS, hasBackButton: true,
    fetch: (query) => dashboardApi.consolidatedAmounts(monthQuery(query)), toRow: consolidatedRow,
  },
};

// An unknown or missing type has no list (the Blade shows no section).
export const isKnownListType = (type) => Object.prototype.hasOwnProperty.call(LIST_TYPES, type);
export const listTypeConfig = (type) => {
  if (!isKnownListType(type)) return null;
  const { header, tableId, columns, widths, hasBackButton = false } = LIST_TYPES[type];
  return { header, tableId, columns, widths, hasBackButton };
};

// One page of the list (the API sends every row, so the table's search, order and paging are done here, as the Blade's DataTables did).
//   rows = [{ cells: { [column key]: { text, sort? } }, actions }]
//   query = { page (0-based), size, search?, sort?: 'key,asc' | 'key,desc' } -> { content, totalElements, totalPages }
export function pageOfListRows(rows, { page = 0, size, search = '', sort = '' }) {
  const term = search.trim().toLowerCase();
  let matching = term ? rows.filter((row) => Object.values(row.cells).some((cell) => cell.text.toLowerCase().includes(term))) : [...rows];
  const [sortKey, direction] = sort.split(',');
  if (sortKey) {
    const sortValue = (row) => {
      const cell = row.cells[sortKey];
      if (!cell) return '';
      return cell.sort !== undefined ? cell.sort : cell.text.toLowerCase();
    };
    matching.sort((first, second) => (sortValue(first) < sortValue(second) ? -1 : sortValue(first) > sortValue(second) ? 1 : 0));
    if (direction === 'desc') matching = matching.reverse();
  }
  return { content: matching.slice(page * size, (page + 1) * size), totalElements: matching.length, totalPages: Math.ceil(matching.length / size) };
}

export const transactionListService = {
  // query = { month?: 'yyyy-MM', allTime?: boolean } (collection / consolidated lists only).
  // -> { rows: [{ cells, actions }], badge } for a known type.
  async load(type, query = {}) {
    const list = LIST_TYPES[type];
    const { grandTotal, rows } = (await list.fetch(query)) || {};
    const badge = grandTotal === null || grandTotal === undefined || grandTotal === '' ? EMPTY_TOTAL_TEXT : `${list.badgePrefix || ''}${money(grandTotal)}`;
    return { rows: (rows || []).map(list.toRow), badge };
  },

  // Blade: DELETE /etpl/transaction-po-received/{id}; here DELETE /v1/po-received/etpl/{id}. -> { data, message }
  removePo: (id) => poReceivedService.remove(id),
};
