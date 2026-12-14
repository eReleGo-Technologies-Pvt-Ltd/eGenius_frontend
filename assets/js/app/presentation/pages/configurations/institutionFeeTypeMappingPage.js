import { institutionFeeTypeMappingService } from '../../../business/configurations/institutionFeeTypeMappingService.js';
import { clearInvalidOnInput, resetForm, setBusy, validateRequired } from '../../../core/formUtils.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { enableTooltip, enhanceSelectPickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { fillSelectOptions } from '../../components/selectOptions.js';

const CONFLICT_STATUS = 409;      // 409 DUPLICATE on add: every chosen fee type was already mapped (the Blade's warning popup)
const UNAUTHORIZED_STATUS = 401;  // the guard is already sending the user to login: no popup
const ADDED_MESSAGE = 'Fee type mapping added successfully.';
const DELETED_MESSAGE = 'Fee type mapping deleted successfully.';

const form = document.getElementById('feeTypeMappingForm');
const instituteSelect = document.getElementById('institute');
const feeTypeSelect = document.getElementById('fee_type');
const submitButton = document.getElementById('submit');
const tableMount = document.getElementById('masterTable');

// ----- Dropdowns filled from the API (the Blade fills them on the server) -----
async function fillDropdown(select, loadOptions) {
  fillSelectOptions(select, await loadOptions());
  enhanceSelectPickers(form);
}

Promise.all([
  fillDropdown(instituteSelect, institutionFeeTypeMappingService.loadInstitutes),
  fillDropdown(feeTypeSelect, institutionFeeTypeMappingService.loadFeeTypes),
]).catch(reportError);

// ----- List -----
// Swagger: each row carries the actions the user may perform; when the list is absent, allow delete.
const isDeleteAllowed = (item) => !Array.isArray(item.actions) || item.actions.includes('delete');

function buildActionCell(item) {
  const cell = h('td', 'text-sm text-center');
  if (isDeleteAllowed(item)) {
    const link = h('a', 'ms-2 delete', { href: '#', 'data-id': item.id, 'data-bs-toggle': 'tooltip', 'data-bs-placement': 'top', title: 'Delete' },
      createElement('i', 'mdi mdi-delete text-dark table-icon'));
    enableTooltip(link);
    cell.appendChild(link);
  }
  return cell;
}

const buildRow = (item, serialNumber) => h('tr', '', {},
  createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
  createElement('td', 'text-sm font-weight-normal text-wrap', item.institutionName),
  createElement('td', 'text-sm font-weight-normal text-wrap', item.feeTypeName),
  buildActionCell(item));

const table = createDataTable({
  mount: tableMount,
  columns: [
    { label: 'S.N.' },
    { label: 'Institute', sortKey: 'institutionName' },     // TODO(UNVERIFIED): sortable field names
    { label: 'Fee Type', sortKey: 'feeTypeName' },
    { label: 'Action', className: 'text-center' },
  ],
  load: (query) => institutionFeeTypeMappingService.list(query),
  renderRow: buildRow,
  searchPlaceholder: 'Fee Type Mapping',
  emptyText: 'No fee type mapping found.',
  onError: reportError,
});

// ----- Delete (Blade: confirm, DELETE, success popup, reload; every error is a red popup, also 409 IN_USE) -----
tableMount.addEventListener('click', async (event) => {
  const button = event.target.closest('.delete');
  if (!button) return;
  event.preventDefault();
  if (!(await popup.confirmDelete())) return;
  try {
    const result = await institutionFeeTypeMappingService.remove(button.dataset.id);
    await popup.success((result && result.message) || DELETED_MESSAGE);
    table.reload();
  } catch (error) {
    if (error.status !== UNAUTHORIZED_STATUS) popup.error(error.message);
  }
});

// ----- Add (Blade: valid, "Submitting...", POST, success popup, then reload) -----
function resetAddForm() {
  resetForm(form);
  enhanceSelectPickers(form);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  const values = {
    institutionId: instituteSelect.value,
    feeTypeIds: [...feeTypeSelect.selectedOptions].map((option) => option.value),
  };
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await institutionFeeTypeMappingService.create(values);
  } catch (error) {
    setBusy(submitButton, false);
    if (error.status === UNAUTHORIZED_STATUS) return;
    await (error.status === CONFLICT_STATUS ? popup.warning : popup.error)(error.message);
    return;
  }
  setBusy(submitButton, false);                 // release the button now: the popup below waits for the user to press OK
  await popup.success((result && result.message) || ADDED_MESSAGE);
  resetAddForm();
  table.goToFirstPage();
});

clearInvalidOnInput(form);

table.reload();
