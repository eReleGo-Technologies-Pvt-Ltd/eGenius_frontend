import { h } from './dom.js';

// Saves a Blob (for example an Excel file from the API) as a file download: object URL + a temporary link, then the URL is released.
export function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = h('a', '', { href: url, download: fileName });
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// The Blade's exportTableToExcel(): an HTML table saved as an .xls file that Excel opens (no library). The table is copied and borders are
// set on the copy, because the page's own CSS is not part of the file. fileName has no extension; it falls back to 'excel_data'.
const EXCEL_MIME_TYPE = 'application/vnd.ms-excel';
const EXCEL_EXTENSION = '.xls';
const EXCEL_FALLBACK_NAME = 'excel_data';
const BYTE_ORDER_MARK = '﻿';

export function saveTableAsExcel(table, fileName) {
  const copy = table.cloneNode(true);
  [copy, ...copy.querySelectorAll('th, td')].forEach((element) => {
    element.style.borderCollapse = 'collapse';
    element.style.border = '1px solid';
  });
  const blob = new Blob([BYTE_ORDER_MARK, new XMLSerializer().serializeToString(copy)], { type: EXCEL_MIME_TYPE });
  saveBlob(blob, `${fileName || EXCEL_FALLBACK_NAME}${EXCEL_EXTENSION}`);
}

// The Blade's ExcelJS export (exportTransactionOverviewToExcel and the three like it): the header text and every row of a createDataTable list
// (search and paging ignored), only the listed columns, as cell text without markup, in one sheet with thin black borders.
// ExcelJS is the vendored assets/vendor/js/exceljs.min.js (window.ExcelJS). fileName includes the extension.
const XLSX_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const XLSX_SHEET_NAME = 'Sheet1';
const THIN_BLACK_LINE = { style: 'thin', color: { argb: '000000' } };
const THIN_BLACK_BORDER = { top: THIN_BLACK_LINE, left: THIN_BLACK_LINE, bottom: THIN_BLACK_LINE, right: THIN_BLACK_LINE };

export async function saveTableAsXlsx(dataTable, columnIndexes, fileName) {
  if (!window.ExcelJS) throw new Error('The Excel export is not available. Please reload the page.');
  const pick = (cells) => columnIndexes.map((index) => cells[index]);
  const rows = (await dataTable.renderAllRows()).map((row) => pick([...row.cells].map((cell) => cell.textContent.trim())));
  const workbook = new window.ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(XLSX_SHEET_NAME);
  worksheet.addRows([pick(dataTable.headerTexts()), ...rows]);
  worksheet.eachRow({ includeEmpty: true }, (row) => {
    row.eachCell({ includeEmpty: true }, (cell) => { cell.border = THIN_BLACK_BORDER; });
  });
  saveBlob(new Blob([await workbook.xlsx.writeBuffer()], { type: XLSX_MIME_TYPE }), fileName);
}
