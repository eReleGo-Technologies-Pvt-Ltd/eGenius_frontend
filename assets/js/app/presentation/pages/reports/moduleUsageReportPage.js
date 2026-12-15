import { moduleUsageService, pageOfUsageRows } from '../../../business/reports/reportService.js';
import { createDataTable } from '../../components/dataTable.js';
import { saveTableAsXlsx } from '../../components/fileDownload.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

const FETCH_ERROR_TEXT = 'An error occurred while fetching the data. Please try again.';   // the Blade's alert text
const instituteList = document.getElementById('institute-list');
const searchInput = document.getElementById('search-institution');
const offcanvasElement = document.getElementById('offcanvasRight');
const offcanvasTitle = document.getElementById('offcanvasRightLabel');
const tableMount = document.getElementById('moduleUsageTable');
const exportButton = document.getElementById('export');
const EXPORT_FILE = 'moduleUsageReport.xlsx';                       // the Blade's file name
const EXPORT_COLUMNS = [1, 2, 3, 4];                                // Module to Days (no S.N.), as the Blade
let usageTable = null;

// ----- Institute cards (the Blade's @foreach) -----
const usageText = (label, value) => h('span', 'mb-2 text-xs text-body me-3', {}, `${label}: `, createElement('span', 'text-dark font-weight-bold ms-sm-2', value));

const loaderBox = () => h('div', 'loader position-absolute top-50 start-50 translate-middle', { hidden: true },
  h('button', 'btn btn-dark', { type: 'button', disabled: true },
    h('span', 'spinner-grow spinner-grow-sm', { 'aria-hidden': 'true' }),
    h('span', '', { role: 'status' }, 'Loading...')));

const instituteCard = (institute) => h('a', 'fetch_module_usage', { href: '#', 'data-id': institute.id },
  h('ul', 'list-group', {},
    h('li', 'py-3 px-4 mb-4 bg-white border-0 list-group-item d-flex border-radius-lg custom-shadow', {},
      h('div', 'd-flex flex-column mt-2', {},
        h('h6', 'text-sm', {}, institute.name, createElement('span', `badge badge-pill badge-soft-${institute.statusColor} ms-2 fs-12`, institute.statusText)),
        h('div', 'd-flex flex-wrap', {},
          usageText('Commonly Used', institute.commonlyUsed),
          usageText('Intermittently Used', institute.intermittentlyUsed),
          usageText('Rarely Used', institute.rarelyUsed))),
      loaderBox())));

// ----- Search: filters the cards by the heading text (name and badge), no API -----
searchInput.addEventListener('keyup', () => {
  const query = searchInput.value.toLowerCase();
  instituteList.querySelectorAll('.list-group').forEach((group) => {
    group.parentElement.hidden = !group.querySelector('h6').textContent.toLowerCase().includes(query);
  });
});

// ----- Detail: offcanvas with the DataTable of one institute -----
const usageColumns = [
  { label: 'S.N.' },
  { label: 'Module' },
  { label: 'Category' },
  { label: 'Ageing' },
  { label: 'Days', sortKey: moduleUsageService.DAYS_COLUMN_KEY },     // the Blade orders by this column only (ascending first)
];

const usageRow = (row, serialNumber) => h('tr', '', {}, [serialNumber, row.module, row.category, row.usage, row.days].map((text) => h('td', '', {}, text)));

function showDetail({ title, rows }) {
  offcanvasTitle.textContent = title;
  tableMount.replaceChildren();                                       // the Blade destroys and rebuilds the DataTable for every institute
  usageTable = createDataTable({
    mount: tableMount,
    columns: usageColumns,
    load: async (query) => pageOfUsageRows(rows, query),
    renderRow: usageRow,
    searchPlaceholder: 'Search',
    initialSort: { key: moduleUsageService.DAYS_COLUMN_KEY, direction: 'asc' },
  });
  usageTable.reload();
  window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasElement).show();
}

// ----- Export To Excel (the Blade's #export handler: preventDefault, then every row of the open institute's table, vendored ExcelJS) -----
exportButton.addEventListener('click', async (event) => {
  event.preventDefault();
  if (!usageTable) return;
  try {
    await saveTableAsXlsx(usageTable, EXPORT_COLUMNS, EXPORT_FILE);
  } catch (error) {
    reportError(error);
  }
});

instituteList.addEventListener('click', async (event) => {
  const card = event.target.closest('.fetch_module_usage');
  if (!card) return;
  event.preventDefault();
  const loader = card.querySelector('.loader');
  loader.hidden = false;
  try {
    showDetail(await moduleUsageService.loadDetail(card.dataset.id));
  } catch {
    popup.error(FETCH_ERROR_TEXT);
  } finally {
    loader.hidden = true;
  }
});

moduleUsageService.loadInstitutes()
  .then((institutes) => instituteList.replaceChildren(...institutes.map(instituteCard)))
  .catch(reportError);
