import { interestFileSuffix, parseInterestReportRequest, reportService } from '../../../business/reports/reportService.js';
import { h } from '../../components/dom.js';
import { saveTableAsExcel } from '../../components/fileDownload.js';
import { reportError } from '../../components/reportError.js';

const table = document.getElementById('tblData');
const tableBody = document.getElementById('reportBody');
const exportButton = document.getElementById('exportButton');
let exportFileName = '';

// One data row: S.N., INSTITUTION, PRODUCT / MODULE, USER, CONTACT NO., EMAIL (text only).
const dataRow = (row, index) => h('tr', '', {},
  [index + 1, row.institution, row.item, row.user, row.contactNo, row.email].map((text) => h('td', '', {}, text)));

function showReport(report) {
  document.getElementById('reportTitle').textContent = report.title;
  document.getElementById('generatedTime').textContent = report.generatedText;
  document.getElementById('itemHeader').textContent = report.itemHeader;
  tableBody.append(...report.rows.map(dataRow));                // no rows: the title and the headers only (the Blade's empty check is commented out)
  exportFileName = report.fileName;
}

// The Blade's button: exportTableToExcel('tblData', '<file name>' + date('dmYhi')).
exportButton.addEventListener('click', () => saveTableAsExcel(table, `${exportFileName}${interestFileSuffix()}`));

async function loadReport() {
  const request = parseInterestReportRequest(window.location.search);
  showReport(await reportService.loadInterestReport(request));
}

loadReport().catch(reportError);
