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

//
// options (optional, for a Blade export that has them; the default is the plain sheet above):
//   sheetName      the worksheet name (default 'Sheet1')
//   titleRows      [{ text, fontSize, rowHeight?, bordered? }]: rows above the header, each merged over every column, bold and centred
//   serialHeader   text of the first header cell (the Blade writes "S.N." there whatever the table header says)
//   boldHeader     header cells in bold
//   centerCells    header and data cells centred
//   columnWidth    width of every column
export async function saveTableAsXlsx(dataTable, columnIndexes, fileName, { sheetName = XLSX_SHEET_NAME, titleRows = [], serialHeader, boldHeader = false, centerCells = false, columnWidth } = {}) {
  if (!window.ExcelJS) throw new Error('The Excel export is not available. Please reload the page.');
  const pick = (cells) => columnIndexes.map((index) => cells[index]);
  const rows = (await dataTable.renderAllRows()).map((row) => pick([...row.cells].map((cell) => cell.textContent.trim())));
  const workbook = new window.ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);
  titleRows.forEach(({ text, fontSize, rowHeight, bordered }, index) => {
    const rowNumber = index + 1;
    worksheet.mergeCells(rowNumber, 1, rowNumber, columnIndexes.length);
    const cell = worksheet.getCell(rowNumber, 1);
    cell.value = text;
    cell.font = { size: fontSize, bold: true };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    if (rowHeight) worksheet.getRow(rowNumber).height = rowHeight;
    if (bordered) columnIndexes.forEach((_, column) => { worksheet.getCell(rowNumber, column + 1).border = THIN_BLACK_BORDER; });
  });
  const headerTexts = pick(dataTable.headerTexts());
  if (serialHeader) headerTexts[0] = serialHeader;
  worksheet.addRows([headerTexts, ...rows]);
  worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
    if (rowNumber <= titleRows.length) return;
    const isHeader = rowNumber === titleRows.length + 1;
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = THIN_BLACK_BORDER;
      if (isHeader && boldHeader) cell.font = { bold: true };
      if (centerCells) cell.alignment = { horizontal: 'center' };
    });
  });
  if (columnWidth) worksheet.columns.forEach((column) => { column.width = columnWidth; });
  saveBlob(new Blob([await workbook.xlsx.writeBuffer()], { type: XLSX_MIME_TYPE }), fileName);
}
