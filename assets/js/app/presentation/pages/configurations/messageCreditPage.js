import { messageCreditService } from '../../../business/configurations/messageCreditService.js';
import { createDataTable } from '../../components/dataTable.js';
import { pageUrl } from '../../../core/config.js';
import { iconLink } from '../../components/actionIcons.js';
import { createElement, h } from '../../components/dom.js';
import { reportError } from '../../components/reportError.js';

const NEGATIVE_ROW_CLASS = 'text-danger-custom';          // the Blade marks a negative balance in red
const NEGATIVE_CELL_CLASS = 'text-danger fw-bold';

const formatCount = (number) => (number ?? 0).toLocaleString('en-US');          // PHP number_format()

// The Swagger row has the institute and its credits left only (no assigned / message count / used credits): see the README.
function buildRow(item, serialNumber) {
  const negative = (item.availableCredits ?? 0) < 0;
  const cellClass = (base) => (negative ? `${base} ${NEGATIVE_CELL_CLASS}` : base);
  return h('tr', negative ? NEGATIVE_ROW_CLASS : '', {},
    createElement('td', cellClass('text-sm'), String(serialNumber)),
    createElement('td', cellClass('text-sm text-wrap'), item.institutionName || '-'),
    createElement('td', cellClass('text-sm text-center'), formatCount(item.availableCredits)),
    h('td', cellClass('text-sm text-center'), {}, iconLink('', 'View', 'mdi-eye', { href: pageUrl(`pages/configurations/institution-message-credit.html?id=${encodeURIComponent(item.institutionId)}`) })));
}

createDataTable({
  mount: document.getElementById('messageCreditTable'),
  columns: [
    { label: 'S.N.' },
    { label: 'Institution Name', sortKey: 'institutionName', value: (item) => item.institutionName },   // the API sorts by availableCredits / createdAt only, so this list sorts in the browser
    { label: 'Available Credits', sortKey: 'availableCredits', value: (item) => item.availableCredits, className: 'text-center' },
    { label: 'Action', className: 'text-center' },
  ],
  load: (query) => messageCreditService.list(query),
  columnWidths: [10, 50, 25, 15],
  inMemory: true,                                           // about 100 institutes: load them all, then search / sort / page here like the Blade
  renderRow: buildRow,
  searchPlaceholder: 'Institution',
  emptyText: 'No message credits found.',
  onError: reportError,
}).reload();
