import { organizationListService } from '../../../business/organization/organizationListService.js';
import { ledgerPageUrl } from '../../../business/transactions/transactionService.js';
import { pageUrl } from '../../../core/config.js';
import { capitalizeWords } from '../../../core/textUtils.js';
import { iconLink } from '../../components/actionIcons.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { enableLedgerSearch } from '../../components/ledgerSearch.js';
import { reportError } from '../../components/reportError.js';

const EDIT_PAGE = 'pages/organization/edit-organization.html';
const VIEW_ACTIONS = ['view'];
const LOGIN_ACCESS_ACTIONS = ['login-access'];       // Swagger lists no action names for this row; reported to the lead
const ORGANIZATION_ROW_TYPE = 'organization';
const EMPTY_VALUE = '-';
const COPIED_ICON_MS = 1000;
const SEARCH_PLACEHOLDER = 'Search...';

const viewName = new URLSearchParams(window.location.search).get('view') || '';
const organizationOnly = organizationListService.isOrganizationOnly(viewName);
const header = organizationListService.headerOf(viewName);

const canDo = (row, actions) => !Array.isArray(row.actions) || actions.some((action) => row.actions.includes(action));
const text = (value) => (value === null || value === undefined ? '' : String(value));

function editUrl(organizationId, institutionId) {
  const url = new URL(pageUrl(EDIT_PAGE));
  url.searchParams.set('id', organizationId);
  url.searchParams.set('instId', institutionId || organizationId);
  return url.href;
}

// ----- hover details (the Blade's .popover__wrapper) -----
const detailRow = (iconClass, value) => h('tr', '', {},
  h('td', 'border-0', {},
    h('div', 'text', {}, h('label', 'me-1', {}, createElement('i', `mdi ${iconClass}`)), createElement('span', 'fs-13', text(value)))),
  h('td', 'border-0', {},
    h('a', 'copy-link', { href: 'javascript:void(0)' }, createElement('i', 'mdi mdi-content-copy text-body'))));

const detailPopover = (rows) => h('div', 'popover__wrapper', {},
  h('a', 'd-none d-lg-block', { href: 'javascript:void(0)' }, createElement('i', 'mdi mdi-information text-info')),
  h('div', 'popover__content d-none d-lg-block', {},
    h('table', 'table mb-0', {}, h('tbody', '', {}, rows))));

// Copy button of a detail row: copies the value of its row and shows a check mark for a second.
document.addEventListener('click', async (event) => {
  const link = event.target.closest('.copy-link');
  if (!link) return;
  event.preventDefault();
  const value = link.closest('tr').querySelector('.text span');
  try {
    await navigator.clipboard.writeText(value ? value.textContent.trim() : '');
  } catch (error) {
    return;
  }
  const icon = link.querySelector('i');
  icon.className = 'mdi mdi-check';
  setTimeout(() => { icon.className = 'mdi mdi-content-copy text-body'; }, COPIED_ICON_MS);
});

// ----- cells -----
const organizationCell = (row) => h('td', 'text-sm font-weight-normal text-wrap', {},
  h('a', '', { href: editUrl(row.organizationId, row.organizationId) }, capitalizeWords(row.organizationName)),
  detailPopover([
    detailRow('mdi-school', capitalizeWords(row.organizationName)),
    detailRow('mdi-phone', row.organizationMobile),
    detailRow('mdi-email', row.organizationEmail),
  ]));

function institutionCell(row) {
  const cell = h('td', 'text-sm font-weight-normal text-wrap');
  if (!row.institutionId) {
    cell.appendChild(createElement('span', '', EMPTY_VALUE));
    return cell;
  }
  const rows = [detailRow('mdi-school', capitalizeWords(row.institutionName))];
  if (row.institutionMobile) rows.push(detailRow('mdi-phone', row.institutionMobile));
  rows.push(detailRow('mdi-email', row.institutionEmail));
  cell.append(h('a', '', { href: editUrl(row.organizationId, row.institutionId) }, capitalizeWords(row.institutionName)), detailPopover(rows));
  return cell;
}

// POC / BA: OrganizationListPerson { employeeId, name, email, phone }
const personCell = (className, person, withDetails) => {
  const data = person || {};
  const cell = h('td', className, {}, capitalizeWords(data.name));
  if (withDetails) cell.appendChild(detailPopover([detailRow('mdi-email', data.email), detailRow('mdi-phone', data.phone)]));
  else cell.appendChild(createElement('span', '', EMPTY_VALUE));
  return cell;
};

const isInstitutionRow = (row) => row.type !== ORGANIZATION_ROW_TYPE && Boolean(row.institutionId);

function actionCell(row) {
  const cell = h('td', 'text-sm text-center');
  if (canDo(row, VIEW_ACTIONS)) cell.appendChild(iconLink('', 'View', 'mdi-eye', { href: editUrl(row.organizationId, row.institutionId) }));
  if (isInstitutionRow(row)) cell.appendChild(iconLink('ms-1', 'View Ledger', 'mdi-book-open-variant', { href: ledgerPageUrl(row.organizationId, row.institutionId) }));
  if (isInstitutionRow(row) && canDo(row, LOGIN_ACCESS_ACTIONS)) {
    cell.appendChild(iconLink('ms-1 login-access', 'Login Access', 'mdi-account-box', { href: '#', 'data-id': row.institutionId }));
  }
  return cell;
}

const serialCell = (serialNumber) => createElement('td', 'text-sm font-weight-normal', String(serialNumber));
const locationCell = (row) => createElement('td', 'text-sm font-weight-normal text-wrap', text(row.location));

const buildInstitutionRow = (row, serialNumber) => h('tr', '', {},
  serialCell(serialNumber),
  organizationCell(row),
  institutionCell(row),
  personCell('text-sm font-weight-normal text-wrap', row.poc, true),
  personCell('text-sm font-weight-normal text-wrap', row.ba, Boolean(row.institutionId)),
  locationCell(row),
  actionCell(row));

const buildOrganizationRow = (row, serialNumber) => h('tr', '', {},
  serialCell(serialNumber),
  organizationCell(row),
  personCell('text-sm font-weight-normal', row.poc, true),
  createElement('td', 'text-sm font-weight-normal', text(row.location)),
  actionCell(row));

// ----- table: the Blade has two tables, one per kind of view. The Swagger list has no sort parameter, so no column sorts. -----
const institutionSection = document.getElementById('institutionListSection');
const organizationSection = document.getElementById('organizationListSection');
(organizationOnly ? institutionSection : organizationSection).remove();
document.getElementById(organizationOnly ? 'organizationListHeader' : 'institutionListHeader').textContent = header;

const tableOptions = organizationOnly
  ? {
    mount: document.getElementById('organizationTbl'),
    columns: [{ label: 'S.N.' }, { label: 'Organization' }, { label: 'POC' }, { label: 'Location' }, { label: 'Action', className: 'text-center' }],
    renderRow: buildOrganizationRow,
  }
  : {
    mount: document.getElementById('organizationInstituteTbl'),
    columns: [{ label: 'S.N.' }, { label: 'Organization' }, { label: 'Institution' }, { label: 'POC' }, { label: 'BA' }, { label: 'Location' }, { label: 'Action', className: 'text-center' }],
    renderRow: buildInstitutionRow,
  };

const organizationTable = createDataTable({
  ...tableOptions,
  load: (query) => organizationListService.list(viewName, query),
  searchPlaceholder: SEARCH_PLACEHOLDER,
  onError: reportError,
});

// ----- Login Access: open the tab inside the click (popup blockers), then send it to the institution's domain -----
tableOptions.mount.addEventListener('click', async (event) => {
  const link = event.target.closest('.login-access');
  if (!link) return;
  event.preventDefault();
  const tab = window.open('', '_blank');
  try {
    const redirectUrl = await organizationListService.loginAccessUrl(link.dataset.id);
    if (tab) tab.location.href = redirectUrl;
    else window.location.href = redirectUrl;
  } catch (error) {
    if (tab) tab.close();
    reportError(error);
  }
});

// ----- search box: opens the Transactions page (ledger) of the chosen organization / institution -----
enableLedgerSearch(document.getElementById('autocomplete'), document.getElementById('id_organization'), document.getElementById('id_institution'));

// ----- count cards -----
const COUNT_ELEMENTS = Object.freeze({
  organizations: 'organizationCount',
  institutions: 'institutionCount',
  activeInstitutions: 'activeInstitutionCount',
  inactiveInstitutions: 'inactiveInstitutionCount',
});

async function showCounts() {
  try {
    const counts = (await organizationListService.counts()) || {};
    Object.entries(COUNT_ELEMENTS).forEach(([field, elementId]) => { document.getElementById(elementId).textContent = String(counts[field] ?? 0); });
  } catch (error) {
    reportError(error);
  }
}

showCounts();
organizationTable.reload();
