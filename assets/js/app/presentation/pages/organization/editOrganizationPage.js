import { institutionService } from '../../../business/organization/institutionService.js';
import { organizationService } from '../../../business/organization/organizationService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { enhanceSelectPickers, setSelectPickerValue } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { PANEL_MODE, addInstitutionPanel } from './institutionForm.js';
import { completeOrganizationAddress, ORGANIZATION_LIST_PAGE, addManagementRow, fillOrganizationForm, prepareOrganizationForm, readOrganizationFiles, readOrganizationValues } from './organizationForm.js';
import { showSavedFiles } from './savedAttachments.js';

// Edit Organization page (Blade: Organization/editOrganizationInstitution, route /etpl/organization/{id}/{instId}).
// ?id=<organizationId>&instId=<institutionId, or the organization id when the organization itself was opened>
// Modules: Laravel lists all top-level institution modules (ModuleService::getAllParents('institution')). Java has that only for the Developer role,
// so the page offers the modules already used by this organization's institutions (GET /modules/etpl/institution-modules). A module none of them
// uses cannot be chosen until the Java team adds an endpoint for central admins.
// Shows the organization accordion and one accordion per institution of the organization; instId says which one is open.

const UPDATED_FALLBACK = 'Data Updated successfully!';       // Laravel: OrganizationService::update
const DELETED_FALLBACK = 'Deleted successfully.';
const LOGIN_BACKGROUND_TEMPLATE = 'login1';                  // Blade: a saved login / dashboard background selects "Login Template1"
const SAVED_ROW_ACTIONS_CLASS = 'col-12 col-lg-1';

const params = new URLSearchParams(window.location.search);
const organizationId = params.get('id');
const selectedInstitutionId = params.get('instId') || organizationId;

const organizationForm = document.getElementById('organizationForm');
const submitButton = document.getElementById('submit');
const institutionList = document.getElementById('institutionList');
const institutionCount = document.getElementById('institutionCount');
const addInstitutionButton = document.getElementById('addMoreInstitution');
const byId = (id) => document.getElementById(id);

const ucwords = (value) => String(value || '').replace(/\b\w/g, (letter) => letter.toUpperCase());

let moduleOptions = [];                                      // filled once the institution list is known; a failure leaves the Modules select empty (no popup)

// ----- Organization: Edit / Cancel (Blade: #editButton, #cancelButton) -----
function setEditing(editing) {
  organizationForm.querySelectorAll('.selectEditable').forEach((select) => select.classList.toggle('disabled', !editing));
  enhanceSelectPickers(organizationForm);
  organizationForm.querySelectorAll('.editable').forEach((input) => { input.readOnly = !editing; });
  byId('editableAttachment').classList.toggle('d-none', !editing);
  byId('defaultAttachment').classList.toggle('d-none', editing);
  organizationForm.querySelector('.editButtonDiv').classList.toggle('d-none', editing);
  organizationForm.querySelector('.addButtonDiv').classList.toggle('d-none', !editing);
  byId('add_more').classList.toggle('d-none', !editing);
  organizationForm.querySelectorAll('.delete_button').forEach((button) => button.classList.toggle('d-none', !editing));
  byId('editableWebsiteSetting').classList.toggle('d-none', !editing);
  byId('defaultWebsiteSetting').classList.toggle('d-none', editing);
}

// Saved members keep the trash button (and their id); the others keep what an added row has.
function markManagementRows() {
  const rows = [...byId('repeater').querySelectorAll(':scope > [data-id]')];
  const savedCount = rows.filter((row) => row.querySelector('[name="management_id[]"]').value).length;
  rows.forEach((row) => {
    const memberId = row.querySelector('[name="management_id[]"]').value;
    const deleteButton = row.querySelector('.delete_button');
    const removeButton = row.querySelector('.remove_button');
    if (!memberId) { deleteButton.remove(); return; }
    if (removeButton) removeButton.remove();
    deleteButton.id = memberId;
    deleteButton.dataset.id = row.dataset.id;
    if (savedCount === 1) deleteButton.disabled = true;
    deleteButton.parentElement.className = SAVED_ROW_ACTIONS_CLASS;
    row.querySelectorAll('input:not([type="hidden"])').forEach((input) => { input.classList.add('editable'); input.readOnly = true; });
  });
}

function showOrganization(detail) {
  byId('organizationTitle').textContent = ucwords(detail.name);
  organizationForm.elements.organizationId.value = detail.id;
  showSavedFiles(byId('editableWebsiteSetting'), byId('defaultWebsiteSetting'), {
    loginPage_attachment: detail.loginPageAttachment,
    dashboardPage_attachment: detail.dashboardPageAttachment,
  }, ['loginPage_attachment']);
  showSavedFiles(byId('editableAttachment'), byId('defaultAttachment'), {
    organization_logo: detail.logo,
    po_attachment: detail.poAttachment,
    gst_attachment: detail.gstAttachment,
    pan_attachment: detail.panAttachment,
    registration_attachment: detail.registrationCertificate,
    cancelled_cheque: detail.cancelledCheque,
  });
  prepareOrganizationForm(organizationForm);
  clearInvalidOnInput(organizationForm);
  fillOrganizationForm(organizationForm, detail);
  markManagementRows();
  if (detail.loginPageAttachment || detail.dashboardPageAttachment) {
    setSelectPickerValue(organizationForm.elements.login_template, LOGIN_BACKGROUND_TEMPLATE);
    organizationForm.querySelector('#loginPageSection').classList.remove('d-none');
    organizationForm.querySelector('#dashboardPageSection').classList.remove('d-none');
  }
}

byId('editButton').addEventListener('click', () => setEditing(true));
byId('cancelButton').addEventListener('click', () => setEditing(false));

byId('add_more').addEventListener('click', () => {
  addManagementRow(organizationForm).querySelector('.delete_button').remove();   // a new row has no saved member to delete
});

// Delete a saved management member (Blade: .delete_button)
byId('repeater').addEventListener('click', async (event) => {
  const button = event.target.closest('.delete_button');
  if (!button || button.disabled) return;
  event.preventDefault();
  if (!(await popup.confirmDelete())) return;
  let result;
  try {
    result = await organizationService.removeManagement(button.id);
  } catch (error) {
    reportError(error);
    return;
  }
  await popup.success((result && result.message) || DELETED_FALLBACK);
  window.location.reload();                                                          // Blade: window.location.reload()
});

// Update organization (Blade: #organizationForm submit)
organizationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(organizationForm)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    await completeOrganizationAddress(organizationForm);   // fills the hidden city / state when no pincode suggestion was chosen
    result = await organizationService.update(organizationId, readOrganizationValues(organizationForm), readOrganizationFiles(organizationForm));
  } catch (error) {
    reportError(error);                         // an "already exists" answer (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || UPDATED_FALLBACK);
  window.location.replace(pageUrl(ORGANIZATION_LIST_PAGE));                          // Blade: location.replace('/etpl/organization')
});

// ----- Institutions -----
async function loadInstitution(row) {
  const detail = await institutionService.get(row.id);
  const businessAssociates = await institutionService.businessAssociates(row.id).catch(() => []);   // the select is read-only: no list simply leaves it empty
  return { detail, businessAssociates };
}

async function showInstitutions() {
  let rows = [];
  try {
    rows = await institutionService.listOfOrganization(organizationId);
  } catch (error) {
    reportError(error);
  }
  const [results, modules] = await Promise.all([
    Promise.allSettled(rows.map(loadInstitution)),
    institutionService.modules(rows.map((row) => row.id)).catch(() => []),
  ]);
  moduleOptions = modules;
  const failure = results.find((result) => result.status === 'rejected');
  if (failure) reportError(failure.reason);
  const loaded = results.filter((result) => result.status === 'fulfilled').map((result) => result.value);

  // Blade: the other institutions first, the selected one last
  const ordered = [...loaded.filter((entry) => entry.detail.id !== selectedInstitutionId), ...loaded.filter((entry) => entry.detail.id === selectedInstitutionId)];
  ordered.forEach((entry, position) => addInstitutionPanel(institutionList, {
    mode: PANEL_MODE.SAVED,
    index: position + 1,
    organizationId,
    moduleOptions,
    detail: entry.detail,
    businessAssociates: entry.businessAssociates,
    expanded: entry.detail.id === selectedInstitutionId,
  }));
  institutionCount.value = String(Math.max(ordered.length, 1));
  if (ordered.some((entry) => entry.detail.id === selectedInstitutionId)) byId('collapseOne').classList.remove('show');   // Blade: the organization opens unless an institution was chosen
}

// Add Institution (Blade: #addMoreInstitution)
function cancelNewInstitution(item) {
  item.remove();
  document.querySelector('main').scrollTo({ top: 0, behavior: 'smooth' });
  institutionCount.value = String(Number(institutionCount.value) - 1);
  addInstitutionButton.classList.remove('d-none');
}

addInstitutionButton.addEventListener('click', async () => {
  institutionList.querySelectorAll('.accordion-collapse').forEach((collapse) => collapse.classList.remove('show'));
  byId('collapseOne').classList.remove('show');
  const index = Number(institutionCount.value) + 1;
  const item = addInstitutionPanel(institutionList, { mode: PANEL_MODE.NEW, index, organizationId, moduleOptions, onCancelNew: cancelNewInstitution });
  addInstitutionButton.classList.add('d-none');
  institutionCount.value = String(index);
  item.querySelector('.accordion-button').focus();
});

// Focus the accordion header when it opens or closes (Blade: shown / hidden.bs.collapse)
['hidden.bs.collapse', 'shown.bs.collapse'].forEach((eventName) => byId('accordionExample').addEventListener(eventName, (event) => {
  const header = event.target.previousElementSibling;
  const button = header && header.querySelector('button');
  if (button) button.focus();
}));

async function start() {
  if (!organizationId) { window.location.replace(pageUrl(ORGANIZATION_LIST_PAGE)); return; }
  let detail;
  try {
    detail = await organizationService.get(organizationId);
  } catch (error) {
    reportError(error);
    return;
  }
  showOrganization(detail);
  await showInstitutions();
}

start();
