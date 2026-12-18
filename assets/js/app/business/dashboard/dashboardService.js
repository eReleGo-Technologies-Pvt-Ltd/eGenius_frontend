import { dashboardApi } from '../../data/dashboard/dashboardApi.js';
import { pageUrl } from '../../core/config.js';
import { ledgerPageUrl } from '../transactions/transactionService.js';
import { authService } from '../auth/authService.js';
import { pageOfRows } from '../clientPaging.js';

// ETPL dashboard (Blade: ETPLUsersAuthController::dashboard, etpl/serviceDashboard + etpl/dashboard).

// Blade: only the role labelled exactly 'developer' gets the Developer Dashboard; every other role gets the service dashboard.
const DEVELOPER_ROLE_LABEL = 'developer';

// The month picker shows MM/YYYY; the API takes yyyy-MM.
const PICKER_MONTH = /^(\d{2})\/(\d{4})$/;
const API_MONTH = /^(\d{4})-(\d{2})$/;
const MONTHS_IN_YEAR = 12;
const MONTH_PAD = 2;
const MONTH_NAME_LOCALE = 'en-US';

// Monthly Transaction Overview and Monthly Renewal Overview blocks (Blade: etpl/serviceDashboard, Laravel dev branch). One set of rules, two kinds.
export const OVERVIEW_KIND = Object.freeze({ TRANSACTION: 'transaction', RENEWAL: 'renewal' });
const OVERVIEW_LABEL = { [OVERVIEW_KIND.TRANSACTION]: 'Transaction', [OVERVIEW_KIND.RENEWAL]: 'Renewal' };
const OVERALL_LABEL = 'Overall Summary';                      // no month = all time
const TRANSACTION_LIST_PAGE = 'pages/transactions/transaction-list.html';
const ORGANIZATION_EDIT_PAGE = 'pages/organization/edit-organization.html';   // serves the Laravel route /etpl/organization/{id}/{instId}

const sum = (rows, field) => rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);

export const dashboardService = {
  // currentUser.role.label is the same field the user menu shows (authService.getCurrentUser()).
  async isDeveloper() {
    const currentUser = await authService.getCurrentUser();
    return Boolean(currentUser.role) && currentUser.role.label === DEVELOPER_ROLE_LABEL;
  },

  getInstitutionSummary: () => dashboardApi.institutionSummary(),
  getPoReceivedSummary: () => dashboardApi.poReceivedSummary(),
  getPaymentReceivedSummary: () => dashboardApi.paymentReceivedSummary(),
  getOverdueSummary: () => dashboardApi.overdueSummary(),
  // month: 'yyyy-MM', or null for every month (the Overall Summary button: allTime=true).
  getPaymentCollectionSummary: (month) => dashboardApi.paymentCollectionSummary(month),

  // Blade: moment().format('YYYY-MM')
  currentMonth(now = new Date()) {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(MONTH_PAD, '0')}`;
  },

  // '12/2026' (the picker) -> '2026-12'; null when it is not a month.
  toApiMonth(pickerText) {
    const match = PICKER_MONTH.exec(String(pickerText || ''));
    if (!match || Number(match[1]) < 1 || Number(match[1]) > MONTHS_IN_YEAR) return null;
    return `${match[2]}-${match[1]}`;
  },

  // '2026-12' -> 'December 2026' (Blade: moment().format('MMMM YYYY')); anything else is shown as it is.
  monthLabel(apiMonth) {
    const match = API_MONTH.exec(String(apiMonth || ''));
    if (!match) return String(apiMonth || '');
    const monthName = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
      .toLocaleString(MONTH_NAME_LOCALE, { month: 'long', timeZone: 'UTC' });
    return `${monthName} ${match[1]}`;
  },

  // Blade: "Collection Overview Of {MMMM YYYY}" / "Collection Overview Of Overall Summary" (no month)
  collectionHeading(apiMonth) {
    return `Collection Overview Of ${apiMonth ? this.monthLabel(apiMonth) : OVERALL_LABEL}`;
  },

  // The card list a Collection Overview card opens (Blade: /etpl/transactions/{type}?selectedDate={month}; Overall sends selectedDate=null, which Laravel reads as every month).
  // Here: ?type=...&month=yyyy-MM, or ?type=...&allTime=true when there is no month.
  collectionListUrl(type, apiMonth) {
    const url = new URL(pageUrl(TRANSACTION_LIST_PAGE));
    url.searchParams.set('type', type);
    if (apiMonth) url.searchParams.set('month', apiMonth);
    else url.searchParams.set('allTime', 'true');
    return url.href;
  },

  // ----- Monthly Transaction / Renewal Overview -----
  // kind: OVERVIEW_KIND. month: 'yyyy-MM', or null / undefined for all time ("Overall Summary").

  // Resolves { rows: AssociateOverviewRow[], totals: { institutionCount, totalDue, totalCollection, balance } } (the Blade's Grand Total row: sums of the rows).
  async loadAssociateOverview(kind, month) {
    const call = kind === OVERVIEW_KIND.RENEWAL ? dashboardApi.associateRenewalOverview : dashboardApi.associateTransactionOverview;
    const rows = (await call(month || null)) || [];
    return {
      rows,
      totals: { institutionCount: sum(rows, 'institutionCount'), totalDue: sum(rows, 'totalDue'), totalCollection: sum(rows, 'totalCollection'), balance: sum(rows, 'balance') },
    };
  },

  // businessAssociateId null / undefined: every institute (the Blade's "all details" button). Resolves { rows: AssociateInstitutionRow[], totals: { totalDue, totalCollection, balance } }.
  async loadAssociateInstitutions(kind, businessAssociateId, month) {
    const call = kind === OVERVIEW_KIND.RENEWAL ? dashboardApi.associateRenewals : dashboardApi.associateTransactions;
    const rows = (await call(businessAssociateId || null, month || null)) || [];
    return { rows, totals: { totalDue: sum(rows, 'totalDue'), totalCollection: sum(rows, 'totalCollection'), balance: sum(rows, 'balance') } };
  },

  // "Transaction Overview Of December 2026" / "... Of Overall Summary"
  overviewHeading(kind, month) {
    return `${OVERVIEW_LABEL[kind]} Overview Of ${month ? this.monthLabel(month) : OVERALL_LABEL}`;
  },

  // Offcanvas title of one associate: "Transaction Details Of {name} - December 2026" / "... - Overall Summary"
  associateDetailsTitle(kind, associateName, month) {
    return `${OVERVIEW_LABEL[kind]} Details Of ${associateName} - ${month ? this.monthLabel(month) : OVERALL_LABEL}`;
  },

  // Offcanvas title of the "all details" button: "All Transaction Details Of December 2026" / "Overall Transaction Details"
  allDetailsTitle(kind, month) {
    return month ? `All ${OVERVIEW_LABEL[kind]} Details Of ${this.monthLabel(month)}` : `Overall ${OVERVIEW_LABEL[kind]} Details`;
  },

  // The overview lists are not paged: search, order and paging happen here (the Blade's DataTables do it in the browser). Same shape as the paged lists.
  //   query = { page, size, search?, sort? ("key,asc|desc") }; options.searchText(row) = the text the search looks in, options.sortValue(row, key) = the value a column is ordered by.
  pageOfRows,

  // Laravel /etpl/organization/{organizationId}/{institutionId} is the edit page of the institution.
  institutionPageUrl(organizationId, institutionId) {
    const url = new URL(pageUrl(ORGANIZATION_EDIT_PAGE));
    url.searchParams.set('id', organizationId);
    url.searchParams.set('instId', institutionId || organizationId);
    return url.href;
  },

  // Laravel /etpl/transactions?id_organization=&id_institution=
  ledgerUrl: (organizationId, institutionId) => ledgerPageUrl(organizationId, institutionId),
};
