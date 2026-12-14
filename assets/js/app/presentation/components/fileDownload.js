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
