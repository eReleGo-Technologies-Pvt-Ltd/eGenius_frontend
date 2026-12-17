import { DAY_SORT, EXPORT, EXPORT_COLUMN_WIDTH, MONTH_SORT, SERIAL_HEADER, exportTitleRows, studentCountService } from '../../../business/student-counts/studentCountService.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { saveTableAsXlsx } from '../../components/fileDownload.js';
import { reportError } from '../../components/reportError.js';

// Month-wise student counts of one institute and contract year, with the Daily Count offcanvas
// (Blade: StudentCounts/viewMonthlyCounts, Laravel /etpl/view-student-counts/{organization}/{institution}/{contractYear}).

const byId = (id) => document.getElementById(id);
const offcanvasElement = byId('dailycounteOffcanvas');
const dailyTitle = byId('dailycountLabel');

let viewRequest = null;                                               // { organizationId, institutionId, contractYear } from the page address
let exportContext = { organizationName: '', institutionName: '', contractYear: '' };
let monthRows = [];
let dayTable = null;
let latestDayRequest = 0;

// ----- Month-wise table (Blade: loadMonthwiseCounts) -----
const centeredCell = (text) => h('td', 'text-center', {}, String(text));

const monthColumns = [
  { label: 'S.N.', className: 'text-center', width: '10%' },
  { label: 'Month & Year', sortKey: MONTH_SORT.MONTH, className: 'text-center', width: '18%' },
  { label: 'Total Students', sortKey: MONTH_SORT.TOTAL, className: 'text-center', width: '18%' },
  { label: 'Active Students', sortKey: MONTH_SORT.ACTIVE, className: 'text-center', width: '18%' },
  { label: 'Inactive Students', sortKey: MONTH_SORT.INACTIVE, className: 'text-center', width: '18%' },
  { label: 'Action', className: 'text-center', width: '18%' },
];

const dailyCountLink = (row) => h('a', 'view-daily-count', { href: '#', 'data-monthyear': row.monthLabel, 'data-month': row.month, title: 'View Daily Count' },
  createElement('i', 'mdi mdi-view-list text-dark table-icon'));

const monthRow = (row, serialNumber) => h('tr', '', {},
  centeredCell(serialNumber),
  centeredCell(row.monthLabel),
  centeredCell(row.total),
  centeredCell(row.active),
  centeredCell(row.inactive),
  h('td', 'text-center', {}, dailyCountLink(row)));

const monthTable = createDataTable({
  table: byId('monthwisecount'),
  mount: byId('monthwisecountContainer'),
  columns: monthColumns,
  load: async (query) => studentCountService.pageOfMonthRows(monthRows, query),
  renderRow: monthRow,
  searchPlaceholder: '',
});

// ----- Daily Count offcanvas (Blade: .view-daily-count click) -----
const dayColumns = [
  { label: 'Sl No', className: 'text-center', width: '10%' },
  { label: 'Date', sortKey: DAY_SORT.DATE, className: 'text-center', width: '18%' },
  { label: 'Total Students', sortKey: DAY_SORT.TOTAL, className: 'text-center', width: '18%' },
  { label: 'Active Students', sortKey: DAY_SORT.ACTIVE, className: 'text-center', width: '18%' },
  { label: 'Inactive Students', className: 'text-center', width: '18%' },           // the Blade does not let this column be ordered
];

const dayRow = (row, serialNumber) => h('tr', '', {}, centeredCell(serialNumber), centeredCell(row.date), centeredCell(row.total), centeredCell(row.active), centeredCell(row.inactive));

// The Blade keeps one DataTable and clears it; here the table is rebuilt for every month, so the search and page size start again.
function showDays(days) {
  if (dayTable) dayTable.destroy();
  dayTable = createDataTable({
    table: byId('dailyCountTable'),
    mount: byId('dailyCountTableContainer'),
    columns: dayColumns,
    load: async (query) => studentCountService.pageOfDayRows(days, query),
    renderRow: dayRow,
    searchPlaceholder: '',
  });
  dayTable.reload();
  window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasElement).show();
}

byId('monthwisecountContainer').addEventListener('click', async (event) => {
  const link = event.target.closest('.view-daily-count');
  if (!link) return;
  event.preventDefault();
  const requestNumber = ++latestDayRequest;
  dailyTitle.textContent = studentCountService.dailyCountTitle(link.dataset.monthyear);
  try {
    const days = await studentCountService.loadDays(viewRequest, link.dataset.month);
    if (requestNumber === latestDayRequest) showDays(days);
  } catch (error) {
    if (requestNumber === latestDayRequest) reportError(error);
  }
});

// ----- Export To Excel (Blade: exportToExcelMonthwise / exportToExcelDailyCount): every row of the table, whatever the search and page -----
function onExport(exportConfig, getTable) {
  return async (event) => {
    event.preventDefault();
    const table = getTable();
    if (!table) return;
    try {
      await saveTableAsXlsx(table, exportConfig.columns, exportConfig.fileName, {
        sheetName: exportConfig.sheetName,
        titleRows: exportTitleRows(exportConfig, exportContext),
        serialHeader: SERIAL_HEADER,
        boldHeader: true,
        centerCells: true,
        columnWidth: EXPORT_COLUMN_WIDTH,
      });
    } catch (error) {
      reportError(error);
    }
  };
}
byId('export_monthwise_count').addEventListener('click', onExport(EXPORT.MONTH_WISE, () => monthTable));
byId('export_dailycount').addEventListener('click', onExport(EXPORT.DAY_WISE, () => dayTable));

// ----- Start: heading (names in capitals, as the Blade's strtoupper) and the month rows -----
async function start() {
  viewRequest = studentCountService.parseViewRequest(window.location.search);
  monthTable.reload();
  const months = await studentCountService.loadMonths(viewRequest);
  byId('organizationNameHeading').textContent = months.organizationName.toUpperCase();
  byId('institutionNameHeading').textContent = months.institutionName.toUpperCase();
  byId('contractYearHeading').textContent = viewRequest.contractYear.toUpperCase();
  exportContext = { organizationName: months.organizationName, institutionName: months.institutionName, contractYear: viewRequest.contractYear };
  monthRows = months.rows;                                              // months.message (no PO / invalid year) comes with no rows: the Blade shows no message, only the empty table
  await monthTable.goToFirstPage();
}

start().catch(reportError);
