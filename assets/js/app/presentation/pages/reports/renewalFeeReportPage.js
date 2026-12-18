import { EMPTY_TEXT, EXPORT, RENEWAL_SORT, renewalReportService, resultsHeading, validateRenewalDates } from '../../../business/reports/renewalReportService.js';
import { clearInvalidOnInput, validateRequired } from '../../../core/formUtils.js';
import { createDataTable } from '../../components/dataTable.js';
import { h } from '../../components/dom.js';
import { saveTableAsXlsx } from '../../components/fileDownload.js';
import { enhanceDatePickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

// Renewal & Fee Report (Blade: institutionRenewalFeeReport): date range, Type, Submit (every organization the user may see is sent), "Report Results" table, Export To Excel.

const form = document.getElementById('renewalFeeReportForm');
const dateFromInput = document.getElementById('date_from');
const dateToInput = document.getElementById('date_to');
const typeSelect = document.getElementById('type');
const submitButton = document.getElementById('submit');
const resultsRow = document.getElementById('reportResultsRow');
const resultsHeadingElement = document.getElementById('reportResultsHeading');
const exportButton = document.getElementById('export_report_btn');
const SUBMIT_TEXT = 'Submit';
const SUBMIT_BUSY_TEXT = 'Loading...';                                 // the Blade: submitBtn.prop('disabled', true).text('Loading...')

// The Blade's submitBtn.prop('disabled', busy).text(...): fixed texts, so a second submit cannot capture 'Loading...' as the label.
function setSubmitBusy(busy) {
  submitButton.disabled = busy;
  submitButton.textContent = busy ? SUBMIT_BUSY_TEXT : SUBMIT_TEXT;
}

let reportRows = [];
let organizationIds = null;                                           // loaded once; null = not loaded (a failed load is retried on the next Submit)
let latestRequest = 0;

const renewalColumns = [
  { label: 'S.N.' },
  { label: 'Organization', className: 'wrap-cell', sortKey: RENEWAL_SORT.ORGANIZATION },
  { label: 'Institution', className: 'wrap-cell', sortKey: RENEWAL_SORT.INSTITUTION },
  { label: 'Renewal Due Date', sortKey: RENEWAL_SORT.RENEWAL_DATE },
  { label: 'Total Fees Collected', sortKey: RENEWAL_SORT.TOTAL_COLLECTED },
];

const renewalRow = (row, serialNumber) => h('tr', '', {},
  h('td', '', {}, String(serialNumber)),
  h('td', 'wrap-cell', {}, row.organization),
  h('td', 'wrap-cell', {}, row.institution),
  h('td', '', {}, row.renewalDate),
  h('td', 'text-end', {}, row.totalCollectedText));

const renewalTable = createDataTable({
  table: document.getElementById('institutionRenewalFeeTable'),
  mount: document.getElementById('institutionRenewalFeeTableContainer'),
  columns: renewalColumns,
  load: async (query) => renewalReportService.pageOfReportRows(reportRows, query),
  renderRow: renewalRow,
  searchPlaceholder: '',
  emptyText: EMPTY_TEXT,
});

async function ensureOrganizationIds() {
  if (!organizationIds) organizationIds = await renewalReportService.loadOrganizationIds();
  return organizationIds;
}

// Blade: loadReport(). The answer of an older request never overwrites a newer one. The Type only picks the institutes listed (both Java reports are always asked).
async function loadReport() {
  const search = {
    fromDate: dateFromInput.value.trim(),
    toDate: dateToInput.value.trim(),
    type: typeSelect.value,
    typeLabel: typeSelect.selectedOptions[0].textContent,      // the Blade: $('#type option:selected').text()
  };
  const message = validateRenewalDates(search);
  if (message) { popup.error(message); return; }

  const requestNumber = ++latestRequest;
  setSubmitBusy(true);
  try {
    const ids = await ensureOrganizationIds();                          // a failed load shows the error popup below; the report APIs are not called
    const { rows } = ids.length ? await renewalReportService.loadReport({ ...search, organizationIds: ids }) : { rows: [] };   // no organization: nothing to ask for
    if (requestNumber !== latestRequest) return;
    reportRows = rows;
    resultsHeadingElement.textContent = resultsHeading(search);
    resultsRow.classList.remove('d-none');
    await renewalTable.goToFirstPage();
  } catch (error) {
    if (requestNumber === latestRequest) reportError(error);
  } finally {
    if (requestNumber === latestRequest) setSubmitBusy(false);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;                                  // Parsley: "This value is required." under each empty field
  loadReport();
});

// Export To Excel (Blade: exportReportToExcel): header and every row of the table, sheet 'Sheet1', thin borders.
exportButton.addEventListener('click', async (event) => {
  event.preventDefault();
  try {
    await saveTableAsXlsx(renewalTable, EXPORT.columns, EXPORT.fileName);
  } catch (error) {
    reportError(error);
  }
});

enhanceDatePickers(form, { selector: '.flatpickr-date' });
clearInvalidOnInput(form);
ensureOrganizationIds().catch(() => { });                              // started now; a failure is shown (and retried) on Submit
