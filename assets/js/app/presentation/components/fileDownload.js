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
