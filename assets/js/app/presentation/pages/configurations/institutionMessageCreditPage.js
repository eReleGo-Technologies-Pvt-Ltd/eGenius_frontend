import { messageCreditService } from '../../../business/configurations/messageCreditService.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { reportError } from '../../components/reportError.js';

const CELL_CLASS = 'text-sm font-weight-normal';
const EMPTY = '-';
const formatCount = (number) => (number ?? 0).toLocaleString('en-US');

const institutionId = new URLSearchParams(window.location.search).get('id');
const text = (id, value) => { document.getElementById(id).textContent = value; };

// One GET answers with the institute, its balance and one page of the top-ups; the heading is filled from the first answer.
let headingShown = false;
async function load(query) {
  const credits = await messageCreditService.credits(institutionId, query);
  if (!headingShown) {
    headingShown = true;
    text('institutionName', credits.institutionName || EMPTY);
    text('balanceCredits', formatCount(credits.availableCredits));
  }
  return credits.history;
}

const buildRow = (item, serialNumber) => h('tr', '', {},
  createElement('td', CELL_CLASS, String(serialNumber)),
  createElement('td', CELL_CLASS, formatCount(item.creditNumbers)),
  createElement('td', CELL_CLASS, item.creditType || EMPTY),
  createElement('td', CELL_CLASS, item.receivedOn || EMPTY),
  createElement('td', CELL_CLASS, item.amount === null || item.amount === undefined ? EMPTY : String(item.amount)),
  createElement('td', `${CELL_CLASS} text-wrap`, item.narration || EMPTY),
  createElement('td', CELL_CLASS, item.transactionId || EMPTY));

createDataTable({
  mount: document.getElementById('creditHistoryTable'),
  // The API history list has no search, so the history is loaded whole and searched here (value = the text shown in the cell), like the Blade.
  columns: [
    { label: 'S.N.' },
    { label: 'Number Of Credits', value: (item) => formatCount(item.creditNumbers) },
    { label: 'Credit Type', value: (item) => item.creditType || EMPTY },
    { label: 'Received on', value: (item) => item.receivedOn || EMPTY },
    { label: 'Amount', value: (item) => (item.amount ?? EMPTY) },
    { label: 'Narration', value: (item) => item.narration || EMPTY },
    { label: 'Transaction Id', value: (item) => item.transactionId || EMPTY },
  ],
  inMemory: true,
  load,
  renderRow: buildRow,
  searchPlaceholder: 'Search',
  emptyText: 'No credits found.',
  onError: reportError,
}).reload();
