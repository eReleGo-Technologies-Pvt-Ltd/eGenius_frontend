import { institutionService } from '../../../business/organization/institutionService.js';
import { pageUrl } from '../../../core/config.js';
import { allowOnlyCharacters, allowOnlyDigits, allowOnlyLetters, clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { enableTooltip, enhanceAutocomplete, enhanceFileInputs, enhanceSelectPickers, setSelectPickerValue } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { createRepeater } from '../../components/repeater.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { ADDRESS_CHARACTER, ADDRESS_HINT, NAME_CHARACTER, NAME_HINT, ORGANIZATION_LIST_PAGE, searchPostOffices, wireDesignationAutocomplete } from './organizationForm.js';
import { setupCourseRows } from './institutionCourses.js';
import { showSavedFiles } from './savedAttachments.js';

// The institution accordions of the Edit Organization page (Blade: editOrganizationInstitution, the .institutionForm blocks and the
// JavaScript-built "Add Institution" form). Markup: <template id="institutionTemplate"> (saved institution), <template id="newInstitutionTemplate">,
// <template id="institutionPocRowTemplate">; "{n}" in their attributes is the accordion number (the Blade's $index + 1).
//
//   addInstitutionPanel(container, { mode, index, organizationId, moduleOptions, detail, businessAssociates, expanded, onCancelNew })
//     mode 'saved': detail = InstitutionDetail, businessAssociates = [{ employeeId, employeeName }]; mode 'new': the empty form.
//     Returns the accordion item.

export const PANEL_MODE = Object.freeze({ SAVED: 'saved', NEW: 'new' });

const INDEX_TOKEN = '{n}';
const SAVED_ROW_ACTIONS_CLASS = 'col-12 col-lg-1';          // the Blade keeps this column class on saved rows
const ADDED_ROW_ACTIONS_CLASS = 'col-1';                    // ... and this one on added rows
const FOCUS_TRIGGER = 'focus';
const ADDED_FALLBACK = 'Data inserted successfully!';       // Laravel: InstituteService::add
const UPDATED_FALLBACK = 'Data Updated successfully!';      // Laravel: InstituteService::update
const DELETED_FALLBACK = 'Deleted successfully.';
const CHECKING_LABEL = 'Checking...';
const REGISTERING_LABEL = 'Registering...';
const FORCE_UPDATE_DEFAULT = 'true';                        // Blade: ($institutionData['app_force_update'] ?? 'true')

// Form file input name -> Swagger multipart part name.
const FILE_PARTS = Object.freeze({
  institutionLogo: 'logo',
  po_attachment: 'poAttachment',
  gst_attachment: 'gstAttachment',
  pan_attachment: 'panAttachment',
  registration_attachment: 'registrationCertificate',
  cancelled_cheque: 'cancelledCheque',
});

const panelContexts = new WeakMap();                        // form -> { mode, index, detail, pocRows, courseRows, organizationId }
let knownBaseDomain = '';                                   // learned from a dynamic hostname (no API gives the Blade's config('services.cloudflare.base_domain'))

const ucwords = (value) => String(value || '').replace(/\b\w/g, (letter) => letter.toUpperCase());

// ----- Template -----
function cloneWithIndex(template, index) {
  const item = template.content.firstElementChild.cloneNode(true);
  [item, ...item.querySelectorAll('*')].forEach((element) => {
    [...element.attributes].forEach((attribute) => {
      if (attribute.value.includes(INDEX_TOKEN)) element.setAttribute(attribute.name, attribute.value.replaceAll(INDEX_TOKEN, String(index)));
    });
  });
  return item;
}

// ----- Dynamic URL base domain label -----
function applyBaseDomain(root) {
  if (!knownBaseDomain) return;
  root.querySelectorAll('.dynamicBaseDomain').forEach((element) => { element.textContent = knownBaseDomain; });
  root.querySelectorAll('.dynamicBaseLabel').forEach((element) => { element.hidden = false; });
}

function learnBaseDomain(hostname) {
  const dot = String(hostname || '').indexOf('.');
  if (dot < 1) return;
  knownBaseDomain = hostname.slice(dot + 1);
  applyBaseDomain(document);
}

// ----- Typing rules (the Blade's onkeypress / keypress filters) -----
function applyTypingRules(form) {
  const field = (name) => form.elements[name];
  ['pincode', 'institutionContact', 'landlineNumber'].forEach((name) => allowOnlyDigits(field(name)));
  ['postOffice', 'taluk', 'district'].forEach((name) => allowOnlyLetters(field(name)));
  const nameInput = field('institutionName');
  allowOnlyCharacters(nameInput, NAME_CHARACTER);
  enableTooltip(nameInput, { trigger: FOCUS_TRIGGER, title: NAME_HINT });
  const addressInput = field('institutionAddress');
  allowOnlyCharacters(addressInput, ADDRESS_CHARACTER);
  enableTooltip(addressInput, { trigger: FOCUS_TRIGGER, title: ADDRESS_HINT });
}

// ----- Address: pincode suggestions and "Address details same as organization" -----
function wirePincodeLookup(form, index, mode) {
  const setField = (selector, value) => { form.querySelector(selector).value = value || ''; };
  enhanceAutocomplete(form.elements.pincode, {
    search: searchPostOffices,
    onSelect: ({ address }) => {
      setField(`#institutionPostOffice_${index}`, address.postOffice);
      setField(`#institutionTaluk_${index}`, address.taluk);
      setField(`#institutionDistrict_${index}`, address.district);
      if (mode === PANEL_MODE.NEW) {                       // the saved form has no city / state fields (the Blade keeps the saved ones)
        setField(`#institutionCity_${index}`, address.city);
        setField(`#institutionState_${index}`, address.state);
      }
    },
  });
}

function wireSameAsOrganization(form, index, mode, organizationId) {
  const checkbox = form.querySelector(`#checkbox_${index}`);
  const setField = (selector, value) => { form.querySelector(selector).value = value === undefined || value === null ? '' : String(value); };
  const newOnlyFields = ['City', 'State', 'Country'];
  checkbox.addEventListener('change', async () => {
    let address = {};
    if (checkbox.checked) {
      try {
        address = await institutionService.organizationAddress(organizationId);
      } catch (error) {
        reportError(error);
        return;
      }
    }
    setField(`#institutionAddress_${index}`, address.address);
    setField(`#institutionPincode_${index}`, address.pincode);
    setField(`#institutionPostOffice_${index}`, address.postOffice);
    setField(`#institutionDistrict_${index}`, address.district);
    setField(`#institutionTaluk_${index}`, address.taluk);
    if (mode === PANEL_MODE.NEW) newOnlyFields.forEach((name) => setField(`#institution${name}_${index}`, address[name.toLowerCase()]));
  });
}

// ----- URL type / dynamic subdomain (Blade: urlTypeApply, dynSubValidate, the .dyn-* buttons) -----
function resetDynamicBlock(block, clearPrefix = false) {
  block.querySelectorAll('.dyn-url, .dyn-cf').forEach((input) => { input.value = ''; });
  const register = block.querySelector('.dyn-register');
  register.disabled = true;
  register.textContent = 'Register';
  const status = block.querySelector('.dyn-status');
  status.textContent = '';
  status.classList.remove('text-danger', 'text-success');
  block.querySelector('.dyn-suggestions').replaceChildren();
  if (clearPrefix) {
    const prefix = block.querySelector('.dyn-prefix');
    prefix.value = '';
    prefix.readOnly = false;
    prefix.classList.remove('is-invalid');
    block.querySelector('.dyn-check').disabled = false;
  }
}

function applyUrlTypes(form) {
  const custom = form.querySelector('.url-type-custom');
  const dynamic = form.querySelector('.url-type-dynamic');
  const customWrap = form.querySelector('.url-custom-wrap');
  const customInput = customWrap.querySelector('.url-custom-input');
  if (custom.checked) {
    customWrap.classList.remove('d-none');
    customInput.disabled = false;
    customInput.required = true;
  } else {
    customWrap.classList.add('d-none');
    customInput.required = false;
    customInput.disabled = true;
    customInput.value = '';
    customInput.classList.remove('is-invalid');
  }
  form.querySelectorAll('.url-dyn-wrap').forEach((wrap) => {
    if (dynamic.checked) { wrap.classList.remove('d-none'); return; }
    wrap.classList.add('d-none');
    if (wrap.classList.contains('dyn-sub')) resetDynamicBlock(wrap, true);
  });
}

const warn = (message) => { popup.warning(message); };

// Returns false (and warns) when the URL type selection is incomplete; same messages and order as the Blade.
function validateUrlSelection(form) {
  const custom = form.querySelector('.url-type-custom');
  const dynamic = form.querySelector('.url-type-dynamic');
  const customInput = form.querySelector('.url-custom-input');
  const dynamicUrl = form.querySelector('.dyn-url');
  const prefixOf = (block) => block.querySelector('.dyn-prefix');
  if (!custom.checked && !dynamic.checked) {
    warn('Please select at least one URL type (Dynamic URL or Custom Website URL).');
    return false;
  }
  if (custom.checked && !customInput.value.trim()) {
    warn('Please enter the Custom Website URL or uncheck it.');
    customInput.focus();
    return false;
  }
  if (dynamic.checked && !form.querySelector('.dyn-ro') && !(dynamicUrl && dynamicUrl.value)) {
    warn('Please check availability and register the dynamic subdomain, or uncheck Dynamic URL, before saving.');
    const prefix = form.querySelector('.dyn-prefix');
    if (prefix) { prefix.classList.add('is-invalid'); prefix.focus(); }
    return false;
  }
  const unregistered = [...form.querySelectorAll('.dyn-sub')].find((block) => prefixOf(block).value.trim() && !block.querySelector('.dyn-url').value);
  if (unregistered) {
    warn('Please check availability and register the dynamic subdomain, or clear the prefix, before saving.');
    prefixOf(unregistered).classList.add('is-invalid');
    prefixOf(unregistered).focus();
    return false;
  }
  return true;
}

function showDynamicStatus(block, className, message) {
  const status = block.querySelector('.dyn-status');
  status.classList.remove('text-danger', 'text-success');
  if (className) status.classList.add(className);
  status.textContent = message;
}

async function checkDynamicUrl(block, button) {
  const prefix = block.querySelector('.dyn-prefix').value.trim().toLowerCase();
  resetDynamicBlock(block);
  if (!prefix) { showDynamicStatus(block, 'text-danger', 'Please enter a subdomain prefix first.'); return; }
  button.disabled = true;
  button.textContent = CHECKING_LABEL;
  try {
    const { data } = await institutionService.checkDynamicUrl(prefix, block.dataset.excludeId);
    if (data.available) {
      showDynamicStatus(block, 'text-success', `${data.hostname || prefix} is available.`);
      block.querySelector('.dyn-register').disabled = false;
      learnBaseDomain(data.hostname);
    } else {
      showDynamicStatus(block, 'text-danger', data.message || `${data.hostname || prefix} is not available.`);
      const suggestions = block.querySelector('.dyn-suggestions');
      if (data.suggestions && data.suggestions.length) {
        const label = document.createElement('span');
        label.className = 'text-muted me-1';
        label.textContent = 'Try:';
        suggestions.append(label);
        data.suggestions.forEach((hostname) => {
          const link = document.createElement('a');
          link.href = '#';
          link.className = 'dyn-suggestion me-2';
          link.textContent = hostname;
          link.dataset.prefix = String(hostname).split('.')[0];
          suggestions.append(link);
        });
      }
    }
  } catch (error) {
    showDynamicStatus(block, 'text-danger', error.message);
  } finally {
    button.disabled = false;
    button.textContent = 'Check availability';
  }
}

async function registerDynamicUrl(block, button) {
  const prefix = block.querySelector('.dyn-prefix').value.trim().toLowerCase();
  button.disabled = true;
  button.textContent = REGISTERING_LABEL;
  try {
    const { data } = await institutionService.registerDynamicUrl(prefix, block.dataset.excludeId);
    block.querySelector('.dyn-url').value = data.hostname;
    block.querySelector('.dyn-cf').value = data.cfHostnameId || '';
    block.querySelector('.dyn-prefix').readOnly = true;
    block.querySelector('.dyn-check').disabled = true;
    button.textContent = 'Registered';
    block.querySelector('.dyn-suggestions').replaceChildren();
    showDynamicStatus(block, 'text-success', `Registered: ${data.hostname}`);
    learnBaseDomain(data.hostname);
  } catch (error) {
    showDynamicStatus(block, 'text-danger', error.message);
    button.disabled = false;
    button.textContent = 'Register';
  }
}

function wireUrlTypes(form) {
  form.querySelectorAll('.url-type-cb').forEach((checkbox) => checkbox.addEventListener('change', () => applyUrlTypes(form)));
  form.addEventListener('input', (event) => {
    if (!event.target.classList.contains('dyn-prefix')) return;
    resetDynamicBlock(event.target.closest('.dyn-sub'));
    event.target.classList.remove('is-invalid');
  });
  form.addEventListener('click', (event) => {
    const block = event.target.closest('.dyn-sub');
    if (!block) return;
    const check = event.target.closest('.dyn-check');
    const register = event.target.closest('.dyn-register');
    const suggestion = event.target.closest('.dyn-suggestion');
    if (check) checkDynamicUrl(block, check);
    if (register) registerDynamicUrl(block, register);
    if (suggestion) {
      event.preventDefault();
      block.querySelector('.dyn-prefix').value = suggestion.dataset.prefix;
      block.querySelector('.dyn-check').click();
    }
  });
}

// ----- Edit / Cancel of a saved institution (Blade: .institutionEditButton / .institutionCancelButton) -----
function setEditing(item, form, index, editing) {
  form.querySelectorAll(`.instituteSelectEditable_${index}`).forEach((select) => {
    if (select.name !== 'business_associate_id') select.classList.toggle('disabled', !editing);   // the business associate stays as assigned (no staff list API)
  });
  enhanceSelectPickers(form);
  form.querySelectorAll(`.instituteEditable_${index}`).forEach((input) => { input.readOnly = !editing; });
  form.querySelectorAll(`.instituteUrlCb_${index}`).forEach((checkbox) => { checkbox.disabled = !editing; });
  form.querySelector(`.institutionEditButtonDiv_${index}`).classList.toggle('d-none', editing);
  form.querySelector(`.institutionAddButtonDiv_${index}`).classList.toggle('d-none', !editing);
  form.querySelector(`#checkbox_${index}`).disabled = !editing;
  item.querySelectorAll('.institute_poc_delete').forEach((button) => button.classList.toggle('d-none', !editing));
  form.querySelector(`#institution_poc_add_more_${index}`).classList.toggle('d-none', !editing);
  item.querySelectorAll('.institution_settings_delete').forEach((button) => button.classList.toggle('d-none', !editing));
  form.querySelector(`#add_more_mapping_${index}`).classList.toggle('d-none', !editing);
  form.querySelector(`#institutionEditableAttachment_${index}`).classList.toggle('d-none', !editing);
  form.querySelector(`#institutionDefaultAttachment_${index}`).classList.toggle('d-none', editing);
}

// ----- POC rows -----
const pocField = (row, name) => row.querySelector(`[name="${name}"]`);

function createPocRepeater(form, index, mode, state) {
  return createRepeater({
    container: form.querySelector(`#poc_repeater_${index}`),
    template: document.getElementById('institutionPocRowTemplate'),
    addedRowActionsClass: ADDED_ROW_ACTIONS_CLASS,
    onRowAdded: (row) => {
      row.querySelectorAll('[name="management_name[]"], [name="management_designation[]"]').forEach(allowOnlyLetters);
      row.querySelectorAll('[name="management_phoneNumber[]"]').forEach(allowOnlyDigits);
      row.querySelectorAll('.institute_management_designation').forEach(wireDesignationAutocomplete);
      const addButton = row.querySelector('[data-action="add-row"]');
      if (mode === PANEL_MODE.NEW) {
        row.querySelector('.institute_poc_delete').remove();
        if (addButton) addButton.id = `institution_poc_add_more_${index}`;
      } else {
        if (addButton) addButton.remove();                                   // a saved institution adds rows with its own "Add New" button
        if (!state.loadingSaved) row.querySelector('.institute_poc_delete').remove();
      }
    },
  });
}

// A row of a saved POC: its id, readonly inputs (until Edit) and the trash button.
function markPocRowSaved(row, poc, index, savedCount) {
  pocField(row, 'management_id[]').value = poc.id || '';
  pocField(row, 'management_name[]').value = poc.name || '';
  pocField(row, 'management_designation[]').value = poc.designation || '';
  pocField(row, 'management_phoneNumber[]').value = poc.phone || '';
  pocField(row, 'management_email_id[]').value = poc.email || '';
  row.querySelectorAll('input:not([type="hidden"])').forEach((input) => { input.classList.add(`instituteEditable_${index}`); input.readOnly = true; });
  const removeButton = row.querySelector('.remove_institution_management_btn');
  const deleteButton = row.querySelector('.institute_poc_delete');
  if (removeButton) removeButton.remove();
  deleteButton.id = poc.id;
  deleteButton.dataset.id = row.dataset.id;
  if (savedCount === 1) deleteButton.disabled = true;
  deleteButton.parentElement.className = SAVED_ROW_ACTIONS_CLASS;
}

function wirePocDelete(container) {
  container.addEventListener('click', async (event) => {
    const button = event.target.closest('.institute_poc_delete');
    if (!button || button.disabled) return;
    event.preventDefault();
    if (!(await popup.confirmDelete())) return;
    let result;
    try {
      result = await institutionService.removePoc(button.id);
    } catch (error) {
      reportError(error);
      return;
    }
    await popup.success((result && result.message) || DELETED_FALLBACK);
    window.location.reload();                                                // Blade: window.location.reload()
  });
}

// ----- Form -> service -----
function readValues(form, context) {
  const valueOf = (name) => (form.elements[name] ? form.elements[name].value : '');
  const checkedOf = (selector) => { const box = form.querySelector(selector); return Boolean(box && box.checked); };
  const dynamicInput = form.querySelector('.dyn-url');
  const detail = context.detail || {};
  const carried = context.mode === PANEL_MODE.SAVED ? context.carried : {};
  const businessAssociate = form.querySelector('[name="business_associate_id"]');
  return {
    organizationId: valueOf('orgId'),
    name: valueOf('institutionName'),
    pincode: valueOf('pincode'),
    postOffice: valueOf('postOffice'),
    taluk: valueOf('taluk'),
    district: valueOf('district'),
    address: valueOf('institutionAddress'),
    city: form.elements.city ? form.elements.city.value : carried.city,
    state: form.elements.state ? form.elements.state.value : carried.state,
    country: form.elements.country ? form.elements.country.value : carried.country,
    contact: valueOf('institutionContact'),
    landline: valueOf('landlineNumber'),
    email: valueOf('institutionEmail'),
    useCustomUrl: checkedOf('.url-type-custom'),
    useDynamicUrl: checkedOf('.url-type-dynamic'),
    websiteUrl: valueOf('websiteUrl'),
    dynamicUrl: dynamicInput ? dynamicInput.value : (detail.dynamicUrl || ''),
    gstNumber: valueOf('gst_number'),
    panNumber: valueOf('pan_number'),
    streamWise: valueOf('stream_wise_required'),
    category: valueOf('institution_category'),
    pocs: context.pocRows.rows().map((row) => ({
      id: pocField(row, 'management_id[]').value,
      name: pocField(row, 'management_name[]').value,
      designation: pocField(row, 'management_designation[]').value,
      phone: pocField(row, 'management_phoneNumber[]').value,
      email: pocField(row, 'management_email_id[]').value,
    })),
    courses: context.courseRows.read(),
    modules: [...form.querySelector('[name="modules[]"]').selectedOptions].map((option) => option.value),
    businessAssociateId: (businessAssociate && businessAssociate.value) || detail.businessAssociateId || '',
    appVersion: valueOf('app_version'),
    appUrl: valueOf('app_url'),
    appForceUpdate: valueOf('app_force_update'),
    iosVersion: valueOf('ios_version'),
    iosUrl: valueOf('ios_url'),
    iosForceUpdate: valueOf('ios_force_update'),
    senderId: form.elements.senderId ? form.elements.senderId.value : carried.senderId,
    entityId: form.elements.entityId ? form.elements.entityId.value : carried.entityId,
    carried,
  };
}

function readFiles(form) {
  return Object.fromEntries(Object.entries(FILE_PARTS).map(([inputName, partName]) => {
    const input = form.elements[inputName];
    return [partName, input && input.files && input.files[0] ? input.files[0] : undefined];
  }));
}

// What the saved institution form does not show but the API takes back (Laravel keeps them as they were).
// The invoice is NOT carried back: sending it on PUT could create a duplicate invoice.
function carriedValues(detail) {
  return {
    instituteTitle: detail.instituteTitle,
    courseType: detail.courseType,
    generalSetting: detail.generalSetting,
    areaPartnerName: detail.areaPartnerName,
    areaPartnerEmail: detail.areaPartnerEmail,
    areaPartnerPhone: detail.areaPartnerPhone,
    zonalPartnerName: detail.zonalPartnerName,
    zonalPartnerEmail: detail.zonalPartnerEmail,
    zonalPartnerPhone: detail.zonalPartnerPhone,
    senderId: detail.senderId,
    entityId: detail.entityId,
    city: detail.city,
    state: detail.state,
    country: detail.country,
  };
}

function wireSubmit(form, context) {
  const isNew = context.mode === PANEL_MODE.NEW;
  const submitButton = form.querySelector('#instituteSubmit');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validateUrlSelection(form)) return;                                 // Blade: dynSubValidate runs before the field check
    if (!validateRequired(form)) return;
    setBusy(submitButton, true, 'Submitting...');
    let result;
    try {
      const values = readValues(form, context);
      const files = readFiles(form);
      result = isNew ? await institutionService.create(values, files) : await institutionService.update(context.detail.id, values, files);
    } catch (error) {
      reportError(error);                                                    // an "already exists" answer (409) is a warning, like the Blade
      return;
    } finally {
      setBusy(submitButton, false);                                          // release the button now: the popup below waits for the user to press OK
    }
    await popup.success((result && result.message) || (isNew ? ADDED_FALLBACK : UPDATED_FALLBACK));
    window.location.replace(pageUrl(ORGANIZATION_LIST_PAGE));                // Blade: location.replace('/etpl/organization')
  });
}

// ----- Saved institution -> form -----
function fillSavedInstitution(item, form, index, detail, businessAssociates) {
  const setValue = (name, value) => { form.elements[name].value = value === undefined || value === null ? '' : String(value); };
  item.querySelector('.institutionTitle').textContent = ucwords(detail.name);
  setValue('institutionId', detail.id);
  setValue('institutionName', detail.name);
  setValue('pincode', detail.pincode);
  setValue('postOffice', detail.postOffice);
  setValue('taluk', detail.taluk);
  setValue('district', detail.district);
  setValue('institutionAddress', detail.address);
  setValue('institutionContact', detail.mobileNumber);
  setValue('landlineNumber', detail.landlineNumber);
  setValue('institutionEmail', detail.email);
  setValue('websiteUrl', detail.websiteUrl);
  setValue('gst_number', detail.gstNumber);
  setValue('pan_number', detail.panNumber);
  setValue('app_version', detail.appVersion);
  setValue('app_url', detail.appUrl);
  setValue('ios_version', detail.iosVersion);
  setValue('ios_url', detail.iosUrl);

  // URL type (Blade: dynamic when there is a dynamic URL; custom when there is a website or no dynamic URL)
  const hasDynamicUrl = Boolean(detail.dynamicUrl);
  const hasCustomUrl = Boolean(detail.websiteUrl) || !hasDynamicUrl;
  form.querySelector('.url-type-dynamic').checked = hasDynamicUrl;
  form.querySelector('.url-type-custom').checked = hasCustomUrl;
  const customWrap = form.querySelector('.url-custom-wrap');
  const customInput = customWrap.querySelector('.url-custom-input');
  customWrap.classList.toggle('d-none', !hasCustomUrl);
  customInput.required = hasCustomUrl;
  customInput.disabled = !hasCustomUrl;
  const dynamicReadOnly = form.querySelector('.dyn-ro');
  if (hasDynamicUrl) {
    dynamicReadOnly.querySelector('.dynamicUrlText').textContent = detail.dynamicUrl;
    learnBaseDomain(detail.dynamicUrl);
  } else {
    dynamicReadOnly.remove();
  }

  fillSelectOptions(form.querySelector('[name="business_associate_id"]'), businessAssociates.map((associate) => ({ value: associate.employeeId, label: ucwords(associate.employeeName) })));
  if (!businessAssociates.length) form.querySelector('[name="business_associate_id"]').required = false;   // nothing to choose from: the saved code is sent back as it is

  showSavedFiles(form.querySelector(`#institutionEditableAttachment_${index}`), form.querySelector(`#institutionDefaultAttachment_${index}`), {
    institutionLogo: detail.logoUrl,
    po_attachment: detail.poAttachmentUrl,
    gst_attachment: detail.gstAttachmentUrl,
    pan_attachment: detail.panAttachmentUrl,
    registration_attachment: detail.registrationCertificateUrl,
    cancelled_cheque: detail.cancelledChequeUrl,
  });
}

function setSavedChoices(form, detail, businessAssociates) {
  setSelectPickerValue(form.querySelector('[name="stream_wise_required"]'), detail.streamwiseMappingRequired ? 'YES' : 'NO');
  setSelectPickerValue(form.querySelector('[name="institution_category"]'), detail.institutionCategory || '');
  setSelectPickerValue(form.querySelector('[name="modules[]"]'), detail.modules || []);
  setSelectPickerValue(form.querySelector('[name="business_associate_id"]'), businessAssociates.length ? (detail.businessAssociateId || businessAssociates[0].employeeId) : '');
  setSelectPickerValue(form.querySelector('[name="app_force_update"]'), String(detail.appForceUpdate ?? FORCE_UPDATE_DEFAULT));
  setSelectPickerValue(form.querySelector('[name="ios_force_update"]'), String(detail.iosForceUpdate ?? FORCE_UPDATE_DEFAULT));
}

export function addInstitutionPanel(container, options) {
  const { mode, index, organizationId, moduleOptions = [], detail = null, businessAssociates = [], expanded = false, onCancelNew = () => {} } = options;
  const isSaved = mode === PANEL_MODE.SAVED;
  const item = cloneWithIndex(document.getElementById(isSaved ? 'institutionTemplate' : 'newInstitutionTemplate'), index);
  container.append(item);
  const form = item.querySelector('.institutionForm');
  form.elements.orgId.value = organizationId;
  item.querySelector('.accordion-collapse').classList.toggle('show', expanded || !isSaved);
  applyBaseDomain(item);

  fillSelectOptions(form.querySelector('[name="modules[]"]'), moduleOptions.map((module) => ({ value: module.id, label: module.displayName })));
  if (isSaved) fillSavedInstitution(item, form, index, detail, businessAssociates);

  // POC rows: saved rows (or one empty row) of a saved institution, one empty row of a new one
  const state = { loadingSaved: isSaved && Boolean(detail.pocs && detail.pocs.length) };
  const pocRows = createPocRepeater(form, index, mode, state);
  if (isSaved && state.loadingSaved) {
    detail.pocs.forEach((poc) => markPocRowSaved(pocRows.addRow(), poc, index, detail.pocs.length));
    state.loadingSaved = false;
  } else {
    pocRows.addRow();
  }
  const courseRows = setupCourseRows(form, index, isSaved, isSaved ? detail.courses : []);
  const context = { mode, index, detail, organizationId, pocRows, courseRows, carried: isSaved ? carriedValues(detail) : {} };
  panelContexts.set(form, context);

  enhanceFileInputs(form);
  enhanceSelectPickers(form);
  if (isSaved) setSavedChoices(form, detail, businessAssociates);

  applyTypingRules(form);
  wirePincodeLookup(form, index, mode);
  wireSameAsOrganization(form, index, mode, organizationId);
  wireUrlTypes(form);
  clearInvalidOnInput(form);
  wireSubmit(form, context);
  wirePocDelete(form.querySelector(`#poc_repeater_${index}`));

  if (isSaved) {
    form.querySelector(`#institution_poc_add_more_${index}`).addEventListener('click', () => pocRows.addRow());
    form.querySelector('.institutionEditButton').addEventListener('click', () => setEditing(item, form, index, true));
    form.querySelector('.institutionCancelButton').addEventListener('click', () => setEditing(item, form, index, false));
  } else {
    form.querySelector('.remove_button').addEventListener('click', (event) => {
      event.preventDefault();
      onCancelNew(item);
    });
  }
  return item;
}
