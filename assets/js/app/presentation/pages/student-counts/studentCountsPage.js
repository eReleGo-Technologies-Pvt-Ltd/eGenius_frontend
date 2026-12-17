import { EXPORT, EXPORT_COLUMN_WIDTH, INSTITUTION_SORT, exportTitleRows, studentCountService } from '../../../business/student-counts/studentCountService.js';
import { createDataTable } from '../../components/dataTable.js';
import { h } from '../../components/dom.js';
import { saveTableAsXlsx } from '../../components/fileDownload.js';
import { enableTooltip, enhanceSelectPickers, onSelectPickerChange, refreshSelectPicker } from '../../components/formPlugins.js';
import { reportError } from '../../components/reportError.js';

// Student Counts (Blade: StudentCounts/getStudentCounts, Laravel /etpl/student-counts): three count cards, organization / institute / contract year
// filters, the institution-wise table with a view link per row, and Export To Excel.

const EMPTY_TEXT = 'No data available';                               // the Blade's message after a search that found nothing
const organizationSelect = document.getElementById('organizationSelect');
const institutionSelect = document.getElementById('institutionSelect');
const contractYearSelect = document.getElementById('contractYear');
const exportButton = document.getElementById('institutionwisecount_export');
const cardIds = { total: 'totalstudents', active: 'activestudents', inactive: 'inactivestudents' };

const selectedValues = (select) => [...select.selectedOptions].map((option) => option.value);

// Fills a multiple select with [{ value, label }] (text only) and chooses the values in `selected`; no change event is fired.
function fillSelect(select, options, selected = []) {
  select.replaceChildren(...options.map(({ value, label }) => h('option', '', { value, selected: selected.includes(value) }, label)));
  refreshSelectPicker(select);
}

// ----- Count cards (Blade: fetchOverallStudentCounts) -----
async function loadOverall() {
  const counts = await studentCountService.loadOverall();
  Object.entries(cardIds).forEach(([name, id]) => { document.getElementById(id).textContent = String(counts[name]); });
  document.querySelectorAll('.spinner-grow').forEach((spinner) => { spinner.hidden = true; });
}

// ----- Institution-wise table (Blade: fetchStudentCountsByInstitutions) -----
const institutionColumns = [
  { label: 'S.N.', width: '8%' },
  { label: 'Organization Name', sortKey: INSTITUTION_SORT.ORGANIZATION, width: '16%' },
  { label: 'Institution Name', sortKey: INSTITUTION_SORT.INSTITUTION, width: '16%' },
  { label: 'Contract Year', sortKey: INSTITUTION_SORT.CONTRACT_YEAR, width: '12%' },
  { label: 'Total Students', sortKey: INSTITUTION_SORT.TOTAL, className: 'text-center', width: '12%' },
  { label: 'Active Students', sortKey: INSTITUTION_SORT.ACTIVE, className: 'text-center', width: '12%' },
  { label: 'Inactive Students', sortKey: INSTITUTION_SORT.INACTIVE, className: 'text-center', width: '12%' },
  { label: 'Action', className: 'text-center', width: '12%' },
];

let institutionRows = [];
let latestCountsRequest = 0;

const countCell = (value) => h('td', '', {}, h('span', 'text-center d-block', {}, String(value)));

function viewIcon(row) {
  const icon = h('i', 'mdi mdi-eye text-dark table-icon view-monthly-counts', {
    'data-organization-id': row.organizationId,
    'data-institution-id': row.institutionId,
    'data-contract-year': row.contractYear,
    'data-bs-toggle': 'tooltip',
    'data-bs-placement': 'top',
    title: 'View',
  });
  enableTooltip(icon);
  return icon;
}

const institutionRow = (row, serialNumber) => h('tr', '', {},
  h('td', '', {}, String(serialNumber)),
  h('td', '', {}, row.organizationName),
  h('td', '', {}, row.institutionName),
  h('td', '', {}, row.contractYear),
  countCell(row.total),
  countCell(row.active),
  countCell(row.inactive),
  h('td', '', {}, h('div', 'text-center', {}, viewIcon(row))));

const institutionTable = createDataTable({
  table: document.getElementById('institutionWiseTable'),
  mount: document.getElementById('institutionWiseTableContainer'),
  columns: institutionColumns,
  load: async (query) => studentCountService.pageOfInstitutionRows(institutionRows, query),
  renderRow: institutionRow,
  searchPlaceholder: '',
  emptyText: EMPTY_TEXT,
});

// The answer of an older request never overwrites a newer one.
async function loadInstitutionCounts() {
  const requestNumber = ++latestCountsRequest;
  try {
    const rows = await studentCountService.loadInstitutionWise({
      organizationIds: selectedValues(organizationSelect),
      institutionIds: selectedValues(institutionSelect),
      contractYears: selectedValues(contractYearSelect),
    });
    if (requestNumber !== latestCountsRequest) return;
    institutionRows = rows;
    await institutionTable.goToFirstPage();
  } catch (error) {
    if (requestNumber === latestCountsRequest) reportError(error);
  }
}

// The eye icon opens the month-wise page of that row (Blade: window.location.href).
document.getElementById('institutionWiseTableContainer').addEventListener('click', (event) => {
  const icon = event.target.closest('.view-monthly-counts');
  if (!icon) return;
  window.location.href = studentCountService.viewUrl({
    organizationId: icon.dataset.organizationId,
    institutionId: icon.dataset.institutionId,
    contractYear: icon.dataset.contractYear,
  });
});

// ----- Filters -----
let latestFilterChange = 0;                                            // a newer change cancels the steps of an older one

// Blade: fetchContractYears. Without an institute the year list is emptied; otherwise the present contract year is chosen.
async function loadContractYears(changeNumber) {
  const institutionIds = selectedValues(institutionSelect);
  if (!institutionIds.length) {
    fillSelect(contractYearSelect, []);
    return true;
  }
  const { contractYears, presentContractYear } = await studentCountService.loadContractYears(selectedValues(organizationSelect), institutionIds);
  if (changeNumber !== latestFilterChange) return false;
  fillSelect(contractYearSelect, contractYears, presentContractYear ? [presentContractYear] : []);
  return true;
}

async function onOrganizationChange() {
  const changeNumber = ++latestFilterChange;
  const organizationIds = selectedValues(organizationSelect);
  try {
    if (organizationIds.length) {
      const institutions = await studentCountService.loadInstitutions(organizationIds);
      if (changeNumber !== latestFilterChange) return;
      fillSelect(institutionSelect, institutions, institutions.map((institution) => institution.value));   // all of them are chosen again
      if (!(await loadContractYears(changeNumber))) return;
    } else {
      fillSelect(institutionSelect, []);
      fillSelect(contractYearSelect, []);
    }
  } catch (error) {
    reportError(error);
    return;
  }
  await loadInstitutionCounts();
}

async function onInstitutionChange() {
  const changeNumber = ++latestFilterChange;
  try {
    if (!(await loadContractYears(changeNumber))) return;
  } catch (error) {
    reportError(error);
    return;
  }
  await loadInstitutionCounts();
}

onSelectPickerChange(organizationSelect, onOrganizationChange);
onSelectPickerChange(institutionSelect, onInstitutionChange);
onSelectPickerChange(contractYearSelect, () => { latestFilterChange += 1; loadInstitutionCounts(); });

// ----- Export To Excel (Blade: exportToExcelofstudentcountInstititutionwise): every row of the table, whatever the search and page -----
exportButton.addEventListener('click', async (event) => {
  event.preventDefault();
  const { columns, fileName, sheetName } = EXPORT.INSTITUTION_WISE;
  try {
    await saveTableAsXlsx(institutionTable, columns, fileName, {
      sheetName,
      titleRows: exportTitleRows(EXPORT.INSTITUTION_WISE),
      boldHeader: true,
      centerCells: true,
      columnWidth: EXPORT_COLUMN_WIDTH,
    });
  } catch (error) {
    reportError(error);
  }
});

// ----- Start (Blade: fetchOverallStudentCounts(); fetchStudentCountsByInstitutions() and the lists the controller put in the page) -----
institutionTable.reload();
loadOverall().catch(reportError);
loadInstitutionCounts();
studentCountService.loadFilters().then(({ organizations, institutions, contractYears }) => {
  fillSelect(organizationSelect, organizations);
  fillSelect(institutionSelect, institutions);
  fillSelect(contractYearSelect, contractYears);
  enhanceSelectPickers(document.body);
}).catch(reportError);
