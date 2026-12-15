import { dashboardService, OVERVIEW_KIND } from '../../../business/dashboard/dashboardService.js';
import { formatRupees } from '../../../core/amountUtils.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { h } from '../../components/dom.js';
import { saveTableAsXlsx } from '../../components/fileDownload.js';
import { clearDatePicker, enableTooltip, enhanceDatePickers } from '../../components/formPlugins.js';
import { reportError } from '../../components/reportError.js';

// The Monthly Transaction Overview and Monthly Renewal Overview blocks of the service dashboard (Blade: etpl/serviceDashboard, Laravel dev branch).
// One module for both: showAssociateOverview(container, kind) starts the block of that kind; each block has its own picker, table, offcanvas and state.

const MONTH_PICKER_FORMAT = 'MM/YYYY';
const MONTH_PICKER_VIEW = 'months';
const OVERALL_BUTTON_LOCK_MS = 1000;              // Blade showSpinner(): the Overall button spins and is disabled for one second
const EMPTY_TEXT = 'No Data Found';
const MONEY_OPTIONS = { locale: 'en-IN' };        // Blade: Intl.NumberFormat('en-IN')
const money = (value) => formatRupees(value, MONEY_OPTIONS);

// Export To Excel (Blade: ExcelJS): the columns after S.N. of each table; the renewal buttons reuse the transaction file names, as the Blade does.
const OVERVIEW_EXPORT_COLUMNS = [1, 2, 3, 4, 5];
const DETAILS_EXPORT_COLUMNS = [1, 2, 3, 4];
const OVERVIEW_EXPORT_FILE = 'exportTransactionOverview.xlsx';
const DETAILS_EXPORT_FILE = 'exportAssociateTransactionDetails.xlsx';

// The ids and classes of each block in pages/dashboard.html (they are the Blade's; the renewal block's spinner ids are made unique).
const BLOCKS = {
  [OVERVIEW_KIND.TRANSACTION]: {
    pickerId: 'monthYearPickerOfTransactionOverview', overallButtonId: 'overallTransactionData', overallSpinnerId: 'spinnerTransaction',
    headingId: 'transactionOverviewHeading', tableSpinnerId: 'tableSpinner', tableContainerId: 'transactionTableContainer', tableId: 'monthlyTransactionOverviewTbl',
    totalIds: { institutionCount: 'totalInstitutionCount', totalDue: 'totalDue', totalCollection: 'totalCollection', balance: 'totalBalance' },
    allDetailsId: 'total_transaction_btn', rowLinkClass: 'action-link', exportButtonId: 'export_transaction_overview_btn', detailsExportButtonId: 'export_associate_transaction_overview_btn',
    offcanvasId: 'offcanvasRight', offcanvasTitleId: 'offcanvasRightLabel', detailsTableId: 'transactionDetailsTable',
    detailTotalIds: { totalDue: 'totalDueOfAssociateTransaction', totalCollection: 'totalCollectionOfAssociateTransaction', balance: 'totalBalanceOfAssociateTransaction' },
    wrapDetailCells: false, showLedgerLink: true,       // the Blade's transaction details: plain cells, "View Ledger"
  },
  [OVERVIEW_KIND.RENEWAL]: {
    pickerId: 'monthYearPickerOfRenewalOverview', overallButtonId: 'overallRenewalData', overallSpinnerId: 'spinnerRenewal',
    headingId: 'renewalOverviewHeading', tableSpinnerId: 'renewalTableSpinner', tableContainerId: 'renewalTableContainer', tableId: 'monthlyRenewalOverviewTbl',
    totalIds: { institutionCount: 'totalInstitutionCountOfRenewal', totalDue: 'totalDueOfRenewal', totalCollection: 'totalCollectionOfRenewal', balance: 'totalBalanceOfRenewal' },
    allDetailsId: 'total_renewal_btn', rowLinkClass: 'renewal-action-link', exportButtonId: 'export_renewal_overview_btn', detailsExportButtonId: 'export_associate_renewal_overview_btn',
    offcanvasId: 'offcanvasRightOfRenewal', offcanvasTitleId: 'offcanvasRightLabelOfRenewal', detailsTableId: 'renewalDetailsTable',
    detailTotalIds: { totalDue: 'totalDueOfAssociateRenewalTransaction', totalCollection: 'totalCollectionOfAssociateRenewalTransaction', balance: 'totalBalanceOfAssociateRenewalTransaction' },
    wrapDetailCells: true, showLedgerLink: false,       // the Blade's renewal details: cells wrapped in divs, only a "Renew" button (not built: no renew screen)
  },
};

const OVERVIEW_COLUMNS = [
  { label: 'S.N.' },
  { label: 'Business Associate', sortKey: 'businessAssociateName' },
  { label: 'Total Institution Count', sortKey: 'institutionCount' },
  { label: 'Total Due Amount', sortKey: 'totalDue' },
  { label: 'Total Collection Amount', sortKey: 'totalCollection' },
  { label: 'Balance Amount', sortKey: 'balance' },
  { label: 'Action', className: 'text-center' },
];

const DETAIL_COLUMNS = [
  { label: 'S.N.' },
  { label: 'Institute Name', sortKey: 'institutionName' },
  { label: 'Total Due Amount', sortKey: 'totalDue' },
  { label: 'Total Collection Amount', sortKey: 'totalCollection' },
  { label: 'Balance Amount', sortKey: 'balance' },
  { label: 'Action', className: 'text-center' },
];

const sortValue = (row, key) => row[key];                                  // numbers sort as numbers, names as text
const overviewSearchText = (row) => [row.businessAssociateName, row.institutionCount, money(row.totalDue), money(row.totalCollection), money(row.balance)].join(' ');
const detailSearchText = (row) => [row.institutionName, money(row.totalDue), money(row.totalCollection), money(row.balance)].join(' ');

const overviewCell = (className, ...children) => h('td', '', {}, h('div', className, {}, ...children));

export function showAssociateOverview(container, kind) {
  const block = BLOCKS[kind];
  const element = (id) => container.querySelector(`#${id}`);
  const picker = element(block.pickerId);
  const heading = element(block.headingId);
  const tableSpinner = element(block.tableSpinnerId);
  const tableContainer = element(block.tableContainerId);
  const offcanvas = element(block.offcanvasId);
  const offcanvasTitle = element(block.offcanvasTitleId);
  const detailsTable = element(block.detailsTableId);
  const allDetailsLink = element(block.allDetailsId);
  const overallButton = element(block.overallButtonId);
  const overallSpinner = element(block.overallSpinnerId);

  let overviewRows = [];
  let latestOverviewRequest = 0;
  let detailTable = null;
  let latestDetailRequest = null;

  // The month the block's own picker shows, as yyyy-MM; null when it is empty (Overall Summary).
  const pickedMonth = () => dashboardService.toApiMonth(picker.value);

  // ----- overview table -----
  const showTotals = (ids, totals) => {
    Object.entries(ids).forEach(([field, id]) => {
      element(id).textContent = field === 'institutionCount' ? String(totals[field]) : money(totals[field]);
    });
  };

  const overviewRow = (row, serialNumber) => h('tr', '', {},
    h('td', '', {}, String(serialNumber)),
    overviewCell('text-capitalize', row.businessAssociateName),
    overviewCell('text-capitalize', String(row.institutionCount)),
    overviewCell('text-end', money(row.totalDue)),
    overviewCell('text-end', money(row.totalCollection)),
    overviewCell('text-end', money(row.balance)),
    overviewCell('text-center', iconLink(block.rowLinkClass, 'View Details', 'mdi-view-list', {
      href: '#', 'data-associate-id': row.businessAssociateId, 'data-associate-name': row.businessAssociateName,
    })));

  const overviewTable = createDataTable({
    table: element(block.tableId),
    mount: tableContainer,
    columns: OVERVIEW_COLUMNS,
    load: async (query) => dashboardService.pageOfRows(overviewRows, query, { searchText: overviewSearchText, sortValue }),
    renderRow: overviewRow,
    searchPlaceholder: '',
    emptyText: EMPTY_TEXT,
  });

  // Blade: fetch...OverviewDashboardData(monthYear) + the heading; an older answer never overwrites a newer one.
  async function loadOverview(month) {
    const requestNumber = ++latestOverviewRequest;
    heading.textContent = dashboardService.overviewHeading(kind, month);
    tableSpinner.hidden = false;
    tableContainer.hidden = true;
    try {
      const { rows, totals } = await dashboardService.loadAssociateOverview(kind, month);
      if (requestNumber !== latestOverviewRequest) return;
      overviewRows = rows;
      showTotals(block.totalIds, totals);
      tableSpinner.hidden = true;
      tableContainer.hidden = false;
      await overviewTable.goToFirstPage();
    } catch (error) {
      if (requestNumber !== latestOverviewRequest) return;
      tableSpinner.hidden = true;
      reportError(error);
    }
  }

  // ----- offcanvas with the institutes of one associate (or of every associate) -----
  const detailRow = (row, serialNumber) => {
    const cell = (className, ...children) => (block.wrapDetailCells ? overviewCell(className, ...children) : h('td', className, {}, ...children));
    const institutionLink = h('a', '', { href: dashboardService.institutionPageUrl(row.organizationId, row.institutionId), target: '_blank', rel: 'noopener' }, row.institutionName);
    const actions = block.showLedgerLink
      ? [iconLink('ms-1', 'View Ledger', 'mdi-book-open-variant', { href: dashboardService.ledgerUrl(row.organizationId, row.institutionId), target: '_blank', rel: 'noopener' })]
      : [];
    return h('tr', '', {},
      cell('', String(serialNumber)),
      cell('', institutionLink),
      cell('text-end', money(row.totalDue)),
      cell('text-end', money(row.totalCollection)),
      cell('text-end', money(row.balance)),
      cell('text-center', ...actions));
  };

  // Blade: fetchAssociate...Data(id, month): the offcanvas opens, the table is rebuilt (search and page size start again) and filled when the list arrives.
  function openDetails(title, businessAssociateId) {
    offcanvasTitle.textContent = title;
    if (detailTable) detailTable.destroy();
    Object.values(block.detailTotalIds).forEach((id) => { element(id).textContent = ''; });

    const request = dashboardService.loadAssociateInstitutions(kind, businessAssociateId, pickedMonth());
    latestDetailRequest = request;
    request.then(({ totals }) => {
      if (latestDetailRequest === request) showTotals(block.detailTotalIds, totals);
    }, () => {});                                              // the table below reports the error

    detailTable = createDataTable({
      table: detailsTable,
      mount: detailsTable.parentElement,
      columns: DETAIL_COLUMNS,
      load: async (query) => dashboardService.pageOfRows((await request).rows, query, { searchText: detailSearchText, sortValue }),
      renderRow: detailRow,
      searchPlaceholder: '',
      emptyText: EMPTY_TEXT,
      onError: reportError,
    });
    detailTable.reload();
    window.bootstrap.Offcanvas.getOrCreateInstance(offcanvas).show();
  }

  // ----- events -----
  tableContainer.addEventListener('click', (event) => {        // the "View Details" icon of a row (also inside a responsive detail row)
    const link = event.target.closest(`.${block.rowLinkClass}`);
    if (!link) return;
    event.preventDefault();
    const month = pickedMonth();
    openDetails(dashboardService.associateDetailsTitle(kind, link.dataset.associateName, month), link.dataset.associateId);
  });

  // Export To Excel: every row of the table, whatever the search and page (Blade: exportTransactionOverviewToExcel and the three like it).
  const exportTable = (getTable, columns, fileName) => async (event) => {
    event.preventDefault();
    const table = getTable();
    if (!table) return;
    try {
      await saveTableAsXlsx(table, columns, fileName);
    } catch (error) {
      reportError(error);
    }
  };
  element(block.exportButtonId).addEventListener('click', exportTable(() => overviewTable, OVERVIEW_EXPORT_COLUMNS, OVERVIEW_EXPORT_FILE));
  element(block.detailsExportButtonId).addEventListener('click', exportTable(() => detailTable, DETAILS_EXPORT_COLUMNS, DETAILS_EXPORT_FILE));

  enableTooltip(allDetailsLink);
  allDetailsLink.addEventListener('click', (event) => {
    event.preventDefault();
    openDetails(dashboardService.allDetailsTitle(kind, pickedMonth()), null);
  });

  overallButton.addEventListener('click', () => {
    overallSpinner.hidden = false;
    overallButton.disabled = true;
    setTimeout(() => { overallSpinner.hidden = true; overallButton.disabled = false; }, OVERALL_BUTTON_LOCK_MS);
    clearDatePicker(picker);
    loadOverview(null);
  });

  enhanceDatePickers(container, {
    selector: `#${block.pickerId}`,
    format: MONTH_PICKER_FORMAT,
    viewMode: MONTH_PICKER_VIEW,
    defaultToday: true,
    onChange: (pickerText) => {
      const month = dashboardService.toApiMonth(pickerText);
      if (month) loadOverview(month);
    },
  });

  return loadOverview(dashboardService.currentMonth());
}
