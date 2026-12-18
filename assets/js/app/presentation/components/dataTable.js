import { createElement, h } from './dom.js';

// Reusable list table with the same look as the DataTables plugin used by the Laravel pages
// (page size, search box, sortable headers, "Showing x to y of z entries", numbered pagination),
// but the paging, search and sorting are done by the Java API (page / size / search / sort).
//
//   const table = createDataTable({
//     mount: document.getElementById('roleTable'),
//     columns: [{ label: 'S.N.' }, { label: 'Display Name', sortKey: 'displayName' }, { label: 'Action', className: 'text-center', width: '12%' }],   // width (optional): the header's CSS width
//     load: (query) => service.list(query),            // query = { page, size, search?, sort? }; resolves { content, totalElements, totalPages }
//     renderRow: (item, serialNumber) => <tr>,
//     searchPlaceholder: 'Role',
//     pageSize: 25,                                    // optional first page size, one of 10, 25, 50, 100 (default 10)
//   });
//   table.reload();
//
// table (optional): a <table> that is already in the page (its <thead> with one <th> per column, its <tbody> and <tfoot>, its id) instead of a generated one;
// it is moved into the table's wrapper inside `mount` (mount = the element that holds the table). The returned destroy() puts it back, empty, so the
// same markup can be filled again (the Blade destroys and rebuilds its DataTable on every open).
//
// Responsive (default): like the DataTables "responsive" plugin, columns that do not fit are hidden from the right
// (the first two stay) and every row gets a "+" button in its first cell that opens a detail row with the hidden values.
// There is no horizontal scrollbar. The first column is expected to be the serial number.

const PAGE_SIZES = [10, 25, 50, 100];     // the API allows at most 100 rows per page
const SEARCH_DELAY_MS = 300;
const PARALLEL_PAGES = 5;                  // in-memory tables: pages fetched at the same time
const PAGES_AROUND_CURRENT = 1;
const MIN_VISIBLE_COLUMNS = 2;
const HIDDEN_CLASS = 'dtr-hidden';
const HEADER_CLASS = 'text-xs text-secondary font-weight-bolder opacity-8';

// initialSort (optional): { key, direction } order used before the user clicks a header (sent as query.sort, shown on the header arrow).
export function createDataTable({ mount, columns, load, renderRow, searchPlaceholder = 'Search', emptyText = 'No data available in table', onError = () => { }, responsive = true, pageSize = PAGE_SIZES[0], initialSort = null, table = null, inMemory = false, columnWidths = null }) {
  const state = { page: 0, size: pageSize, search: '', sort: initialSort, totalElements: 0, totalPages: 0, requestId: 0 };
  let allRows = null;                              // inMemory tables: every row, fetched once

  // ----- header, body, controls -----
  const sizeSelect = h('select', 'custom-select custom-select-sm form-control form-control-sm', { 'aria-label': 'Entries per page' },
    PAGE_SIZES.map((size) => createElement('option', '', String(size))));
  sizeSelect.value = String(pageSize);
  const searchInput = h('input', 'form-control form-control-sm', { type: 'search', placeholder: searchPlaceholder, 'aria-label': 'Search' });
  const tableBody = table ? table.tBodies[0] : createElement('tbody');
  const info = h('div', 'dataTables_info', { role: 'status', 'aria-live': 'polite' });
  const pagination = createElement('ul', 'pagination');

  const headerCells = columns.map((column, index) => {
    const cell = table ? table.tHead.rows[0].cells[index] : h('th', '', {}, column.label);
    cell.className = `${HEADER_CLASS} ${column.className || ''} ${column.sortKey ? 'sorting' : 'sorting_disabled'}`;
    if (column.width) cell.style.width = column.width;
    if (column.sortKey) {                          // the label sits in its own span so the sort arrow can be placed next to it
      const label = h('span', 'dt-sort-label');
      label.append(...cell.childNodes);
      cell.append(label);
    }
    if (column.sortKey) {
      cell.tabIndex = 0;
      cell.addEventListener('click', () => toggleSort(column.sortKey));
      cell.addEventListener('keydown', (event) => { if (event.key === 'Enter') toggleSort(column.sortKey); });
    }
    return cell;
  });
  const tableElement = table || h('table', 'table dataTable nowrap w-100 table-striped mt-4 no-footer');   // "dataTable" carries the sort-arrow CSS (table.dataTable thead .sorting:before)
  if (columnWidths && columnWidths.length === columns.length) {                              // like the Blade's DataTables "columns": [{width}]; fixed widths stop the columns shifting when the rows change
    tableElement.style.tableLayout = 'fixed';
    headerCells.forEach((cell, index) => { cell.style.width = `${columnWidths[index]}%`; });
  }

  const gridColumn = (size, ...children) => h('div', `col-sm-12 col-md-${size}`, {}, children);
  const root = table ? createElement('div') : mount;
  root.className = 'dataTables_wrapper dt-bootstrap4 no-footer';
  root.append(
    h('div', 'row', {},
      gridColumn(6, h('div', 'dataTables_length', {}, h('label', '', {}, 'Show ', sizeSelect, ' entries'))),
      gridColumn(6, h('div', 'dataTables_filter', {}, h('label', '', {}, 'Search:', searchInput)))),
    h('div', 'row', {},
      gridColumn(12, h('div', responsive ? 'dtr-wrap' : 'table-responsive', {}, tableElement))),
    h('div', 'row', {},
      gridColumn(5, info),
      gridColumn(7, h('div', 'dataTables_paginate paging_simple_numbers', {}, pagination))),
  );

  if (table) mount.append(root);
  else tableElement.append(h('thead', 'bg-white thead-light', {}, h('tr', '', {}, headerCells)), tableBody);

  // ----- responsive columns -----
  const wrapper = tableElement.parentElement;
  const openRows = new Set();
  let hiddenColumns = [];                           // indexes, hidden from the right

  const dataRows = () => [...tableBody.querySelectorAll(':scope > tr:not(.dtr-child)')].filter((row) => !row.querySelector('.dataTables_empty'));

  function setColumnHidden(index, hidden) {
    const cells = [headerCells[index], ...dataRows().map((row) => row.cells[index])];
    cells.forEach((cell) => { if (cell) cell.classList.toggle(HIDDEN_CLASS, hidden); });
  }

  function buildChildRow(row) {
    const list = createElement('ul', 'dtr-details');
    hiddenColumns.forEach((index) => {
      const cell = row.cells[index];
      if (!cell) return;
      const data = h('span', 'dtr-data');
      data.append(...[...cell.childNodes].map((node) => node.cloneNode(true)));
      list.append(h('li', '', {}, h('span', 'dtr-title', {}, columns[index].label), data));
    });
    const visibleCount = columns.length - hiddenColumns.length;
    return h('tr', 'dtr-child', {}, h('td', '', { colspan: visibleCount }, list));
  }

  function syncChildRow(row) {
    const next = row.nextElementSibling;
    if (next && next.classList.contains('dtr-child')) next.remove();
    const open = openRows.has(row) && hiddenColumns.length > 0;
    row.classList.toggle('dtr-expanded', open);
    const icon = row.querySelector('.dtr-control i');
    if (icon) icon.className = `mdi ${open ? 'mdi-minus-circle' : 'mdi-plus-circle'}`;
    if (open) row.after(buildChildRow(row));
  }

  function fitColumns() {
    if (!responsive || !tableBody.isConnected) return;
    const rows = dataRows();
    columns.forEach((_, index) => setColumnHidden(index, false));
    hiddenColumns = [];
    for (let index = columns.length - 1; index >= MIN_VISIBLE_COLUMNS && wrapper.scrollWidth > wrapper.clientWidth; index -= 1) {
      setColumnHidden(index, true);
      hiddenColumns.unshift(index);
    }
    tableElement.classList.toggle('dtr-has-hidden', hiddenColumns.length > 0);
    rows.forEach(syncChildRow);
  }

  function addControl(row) {
    const firstCell = row.cells[0];
    if (!firstCell) return;
    const control = h('button', 'dtr-control', { type: 'button', 'aria-label': 'Show details' }, createElement('i', 'mdi mdi-plus-circle'));
    control.addEventListener('click', () => {
      if (openRows.has(row)) openRows.delete(row); else openRows.add(row);
      syncChildRow(row);
    });
    firstCell.prepend(control);
  }

  let resizeTimer = null;
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(fitColumns, 100); };
  if (responsive) window.addEventListener('resize', onResize);

  // ----- rendering -----
  function showMessage(text) {
    const cell = h('td', 'dataTables_empty text-center', { colspan: columns.length }, text);
    tableBody.replaceChildren(h('tr', '', {}, cell));
  }

  function renderSortArrows() {
    headerCells.forEach((cell, index) => {
      const { sortKey } = columns[index];
      if (!sortKey) return;
      const direction = state.sort && state.sort.key === sortKey ? state.sort.direction : null;
      cell.className = `${HEADER_CLASS} ${columns[index].className || ''} ${direction ? `sorting_${direction}` : 'sorting'}`;
      cell.setAttribute('aria-sort', direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none');
    });
  }

  function renderInfo(rowCount) {
    const first = rowCount ? state.page * state.size + 1 : 0;
    info.textContent = `Showing ${first} to ${first ? first + rowCount - 1 : 0} of ${state.totalElements} entries`;
  }

  function pageButton(label, targetPage, { disabled = false, active = false, className = '' } = {}) {
    const link = h('a', 'page-link', { href: '#', 'aria-label': className ? label : `Page ${label}` }, label);
    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (disabled || active) return;
      state.page = targetPage;
      refresh();
    });
    return h('li', `paginate_button page-item ${className} ${active ? 'active' : ''} ${disabled ? 'disabled' : ''}`, {}, link);
  }

  function renderPagination() {
    const last = state.totalPages - 1;
    const items = [pageButton('Previous', state.page - 1, { disabled: state.page <= 0, className: 'previous' })];
    let previousShown = -1;
    for (let page = 0; page <= last; page += 1) {
      const isEdge = page === 0 || page === last;
      if (!isEdge && Math.abs(page - state.page) > PAGES_AROUND_CURRENT) continue;
      if (page - previousShown > 1) items.push(h('li', 'paginate_button page-item disabled', {}, createElement('span', 'page-link', '…')));
      items.push(pageButton(String(page + 1), page, { active: page === state.page }));
      previousShown = page;
    }
    items.push(pageButton('Next', state.page + 1, { disabled: state.page >= last, className: 'next' }));
    pagination.replaceChildren(...items);
  }

  // ----- in-memory mode (a small list the API cannot sort or search by every column): fetch all rows, then search, sort and page here -----
  const cellText = (column, row) => String(column.value ? column.value(row) : '').toLowerCase();

  const sortOf = (column, row) => (column.sortValue || column.value || (() => ''))(row) ?? '';   // sortValue = the raw value when the shown text sorts wrongly (dates)

  // The first answer tells how many pages there are; the others are asked together (5 at a time), not one after another.
  async function fetchAllRows() {
    const pageSize = PAGE_SIZES[PAGE_SIZES.length - 1];
    const first = (await load({ page: 0, size: pageSize })) || {};
    const rows = [...(first.content || [])];
    const rest = Array.from({ length: Math.max((first.totalPages || 0) - 1, 0) }, (_, index) => index + 1);
    for (let start = 0; start < rest.length; start += PARALLEL_PAGES) {
      const answers = await Promise.all(rest.slice(start, start + PARALLEL_PAGES).map((page) => load({ page, size: pageSize })));
      answers.forEach((answer) => rows.push(...((answer && answer.content) || [])));
    }
    return rows;
  }

  async function sliceOfAllRows() {
    if (!allRows) allRows = await fetchAllRows();
    let rows = allRows;
    if (state.search) {
      const needle = state.search.toLowerCase();
      rows = rows.filter((row) => columns.some((column) => cellText(column, row).includes(needle)));
    }
    if (state.sort) {
      const column = columns.find((candidate) => candidate.sortKey === state.sort.key);
      const sign = state.sort.direction === 'desc' ? -1 : 1;
      const compare = (x, y) => (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).toLowerCase().localeCompare(String(y).toLowerCase(), undefined, { numeric: true }));
      rows = [...rows].sort((a, b) => sign * compare(sortOf(column, a), sortOf(column, b)));
    }
    const start = state.page * state.size;
    return { content: rows.slice(start, start + state.size), totalElements: rows.length, totalPages: Math.ceil(rows.length / state.size) };
  }
  // ----- data -----
  async function refresh() {
    const requestId = ++state.requestId;           // ignore answers that arrive after a newer request
    showMessage('Loading…');
    const query = { page: state.page, size: state.size };
    if (state.search) query.search = state.search;
    if (state.sort) query.sort = `${state.sort.key},${state.sort.direction}`;
    try {
      const data = inMemory ? await sliceOfAllRows() : ((await load(query)) || {});
      if (requestId !== state.requestId) return;
      const rows = data.content || [];
      state.totalElements = data.totalElements || 0;
      state.totalPages = data.totalPages || 0;
      if (!rows.length) showMessage(emptyText);
      else {
        openRows.clear();
        tableBody.replaceChildren(...rows.map((row, index) => renderRow(row, state.page * state.size + index + 1)));
        if (responsive) { dataRows().forEach(addControl); fitColumns(); }
      }
      renderInfo(rows.length);
      renderPagination();
      renderSortArrows();
    } catch (error) {
      if (requestId !== state.requestId) return;
      showMessage('Could not load the data.');
      onError(error);
    }
  }

  function toggleSort(sortKey) {
    const ascending = !(state.sort && state.sort.key === sortKey && state.sort.direction === 'asc');
    state.sort = { key: sortKey, direction: ascending ? 'asc' : 'desc' };
    state.page = 0;
    refresh();
  }

  sizeSelect.addEventListener('change', () => { state.size = Number(sizeSelect.value); state.page = 0; refresh(); });

  let searchTimer = null;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.search = searchInput.value.trim(); state.page = 0; refresh(); }, SEARCH_DELAY_MS);
  });

  // Stops this table (pending answers, timers, resize listener) and, for a `table` option, puts the markup back in `mount`, emptied.
  function destroy() {
    state.requestId += 1;
    clearTimeout(searchTimer);
    clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    if (!table) return;
    tableBody.replaceChildren();
    root.remove();
    mount.append(tableElement);
  }

  // For an export (saveTableAsXlsx): the header texts, and every row of the list as rendered <tr> elements, ignoring search, order and paging.
  // Needs a `load` that answers any page size (the client-side lists do; an API-paged list is capped by its API).
  const headerTexts = () => headerCells.map((cell) => cell.textContent.trim());
  async function renderAllRows() {
    const data = (await load({ page: 0, size: Number.MAX_SAFE_INTEGER })) || {};
    return (data.content || []).map((row, index) => renderRow(row, index + 1));
  }

  // reload() is for the page after an add, edit or delete: in-memory tables fetch their rows again; the controls above only re-slice the rows they hold.
  return { reload: () => { allRows = null; return refresh(); }, destroy, headerTexts, renderAllRows, goToFirstPage: () => { allRows = null; state.page = 0; return refresh(); } };
}
