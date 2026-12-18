import { EMPTY_TEXT, EXPORT, RENEWAL_SORT, renewalReportService, resultsHeading, validateRenewalDates } from '../../../business/reports/renewalReportService.js';
import { clearInvalidOnInput, validateRequired } from '../../../core/formUtils.js';
import { createDataTable } from '../../components/dataTable.js';
import { h } from '../../components/dom.js';
import { saveTableAsXlsx } from '../../components/fileDownload.js';
import { enhanceDatePickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

// Renewal & Fee Report (Blade: institutionRenewalFeeReport): date range, Type, Submit, "Report Results" table, Export To Excel.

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
let latestRequest = 0;

const renewalColumns = [
  { label: 'S.N.' },
  { label: 'Organization', className: 'wrap-cell', sortKey: RENEWAL_SORT.ORGANIZATION },
  { label: 'Institution', className: 'wrap-cell', sortKey: RENEWAL_SORT.INSTITUTION },
  { label: 'Renewal Due Date', sortKey: RENEWAL_SORT.RENEWAL_DATE },
  { label: 'Renewal Due Amount', sortKey: RENEWAL_SORT.RENEWAL_DUE_AMOUNT },
  { label: 'Total Fees Collected', sortKey: RENEWAL_SORT.TOTAL_COLLECTED },
  { label: 'TDS', sortKey: RENEWAL_SORT.TOTAL_TDS },
  { label: 'Final Amount Collected', sortKey: RENEWAL_SORT.TOTAL_FINAL_AMOUNT },
];

const renewalRow = (row, serialNumber) => h('tr', '', {},
  h('td', '', {}, String(serialNumber)),
  h('td', 'wrap-cell', {}, row.organization),
  h('td', 'wrap-cell', {}, row.institution),
  h('td', '', {}, row.renewalDate),
  h('td', 'text-end', {}, row.renewalDueAmountText),
  h('td', 'text-end', {}, row.totalCollectedText),
  h('td', 'text-end', {}, row.totalTdsText),
  h('td', 'text-end', {}, row.totalFinalAmountText));

const renewalTable = createDataTable({
  table: document.getElementById('institutionRenewalFeeTable'),
  mount: document.getElementById('institutionRenewalFeeTableContainer'),
  columns: renewalColumns,
  load: async (query) => renewalReportService.pageOfReportRows(reportRows, query),
  renderRow: renewalRow,
  searchPlaceholder: '',
  emptyText: EMPTY_TEXT,
});

// Blade: loadReport(). The answer of an older request never overwrites a newer one.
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
    const { rows } = await renewalReportService.loadReport(search);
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
