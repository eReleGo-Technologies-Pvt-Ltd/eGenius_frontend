import { organizationService, calculateAgreementDates } from '../../../business/organization/organizationService.js';
import { allowOnlyCharacters, allowOnlyDigits, allowOnlyLetters } from '../../../core/formUtils.js';
import { formatDisplayDate } from '../../../core/dateUtils.js';
import { ApiError } from '../../../core/errors.js';
import { enableTooltip, enhanceAutocomplete, enhanceDatePickers, enhanceFileInputs, enhanceSelectPickers, setSelectPickerValue } from '../../components/formPlugins.js';
import { createRepeater } from '../../components/repeater.js';

// What the Add Organization and Edit Organization pages share (Blade: addOrganizationInstitution / editOrganizationInstitution).
//
// Markup the form needs (see pages/organization/add-organization.html):
//   form#organizationForm with the Blade's field names, #repeater (+ <template id="managementRowTemplate"> for one management row),
//   .poc_designation inputs, #login_template with #loginPageSection / #dashboardPageSection, file inputs named like the Blade, hidden #city #state #country #expiry_po_date #renewal_period.
//   A management row may hold <input type="hidden" name="management_id[]"> (edit page): its value is read back as the member id.
//
// Exports:
//   ORGANIZATION_LIST_PAGE / ORGANIZATION_EDIT_PAGE   page paths for pageUrl()
//   organizationEditUrl(id, institutionId)            relative URL of the edit page (Blade: /etpl/organization/{id}/{instId})
//   prepareOrganizationForm(form)                     wires every behaviour below and returns { managementRows } (the repeater, first row already added)
//   readOrganizationValues(form)                      form -> `values` of organizationService.create / update
//   readOrganizationFiles(form)                       form -> `files` of organizationService.create / update (empty inputs give undefined)
//   fillOrganizationForm(form, organizationDetail)    OrganizationDetail -> form (edit page); rebuilds the management rows, keeps member ids
//   addManagementRow(form)                            adds one empty management row and returns it

export const ORGANIZATION_LIST_PAGE = 'pages/organization/organization.html';
export const ORGANIZATION_EDIT_PAGE = 'pages/organization/edit-organization.html';
export const organizationEditUrl = (id, institutionId = id) => `${ORGANIZATION_EDIT_PAGE}?id=${encodeURIComponent(id)}&instId=${encodeURIComponent(institutionId)}`;

const POC_LEVEL_COUNT = 3;
const PINCODE_LENGTH = 6;                                  // Swagger: GET /v1/pincodes/{pincode} needs the whole 6-digit pincode
const MANAGEMENT_ACTIONS_CLASS = 'col-12 col-lg-1';        // the Blade keeps this column class on added rows
const LOGIN_BACKGROUND_TEMPLATE = 'login1';                // "Login Template1" shows the two background file inputs
export const NAME_CHARACTER = /[a-zA-Z ,.'()]/;                   // Blade: .input keypress regex ^[a-zA-Z ,.'-()]+$ (the ' - ( range is ' and ( , so no hyphen)
export const ADDRESS_CHARACTER = /[a-zA-Z0-9 ,.#/'-]/;            // Blade: .input-address keypress regex
export const NAME_HINT = 'Only string with white space, commas, dot, -, () and \' expressions are allowed';
export const ADDRESS_HINT = 'Only string with white space, commas, hyphen, dot, #,  \' and / expressions are allowed';
const FOCUS_TRIGGER = 'focus';

// Form file input name -> Swagger multipart part name.
const FILE_PARTS = Object.freeze({
  organization_logo: 'logo',
  po_attachment: 'poAttachment',
  gst_attachment: 'gstAttachment',
  pan_attachment: 'panAttachment',
  registration_attachment: 'registrationCertificate',
  cancelled_cheque: 'cancelledCheque',
  loginPage_attachment: 'loginPageAttachment',
  dashboardPage_attachment: 'dashboardPageAttachment',
});

const managementRepeaters = new WeakMap();                 // form -> its management repeater

const field = (form, name) => form.elements[name];
const valueOf = (form, name) => (form.elements[name] ? form.elements[name].value : '');

// ----- Typing rules (the Blade's onkeypress / keypress filters) -----
function applyTypingRules(form) {
  ['pincode', 'office_mobile_number', 'landline_number', 'contract_period', 'poc_phoneNumber1', 'poc_phoneNumber2', 'poc_phoneNumber3'].forEach((name) => allowOnlyDigits(field(form, name)));
  ['poc_name1', 'poc_designation1'].forEach((name) => allowOnlyLetters(field(form, name)));
  const nameInput = field(form, 'organization_name');
  allowOnlyCharacters(nameInput, NAME_CHARACTER);
  enableTooltip(nameInput, { trigger: FOCUS_TRIGGER, title: NAME_HINT });
  const addressInput = field(form, 'organization_address');
  allowOnlyCharacters(addressInput, ADDRESS_CHARACTER);
  enableTooltip(addressInput, { trigger: FOCUS_TRIGGER, title: ADDRESS_HINT });
}

function applyManagementRowRules(row) {
  row.querySelectorAll('[name="management_name[]"], [name="management_designation[]"]').forEach(allowOnlyLetters);
  row.querySelectorAll('[name="management_phoneNumber[]"]').forEach(allowOnlyDigits);
}

// ----- Designation autocomplete (Blade: /etpl/organization-designation; a new name is created on save) -----
const designationSearch = async (term) => (await organizationService.designations(term)).map((designation) => ({ label: designation.name, value: designation.name }));
export const wireDesignationAutocomplete = (input) => enhanceAutocomplete(input, { search: designationSearch, onSelect: () => {} });

// ----- Pincode (Blade: /etpl/pincode-address): the suggestions are the post offices of the pincode; choosing one fills the address fields -----
export async function searchPostOffices(term) {
  if (term.length !== PINCODE_LENGTH) return [];
  const addresses = await organizationService.pincodeAddresses(term);
  return addresses.map((address) => ({ label: address.postOffice, value: address.pincode || term, address }));
}

// address = PincodeAddress { postOffice, city, taluk, district, state, pincode }. onlyEmpty: keep what the user already typed in the visible fields.
function fillAddress(form, address, { onlyEmpty = false } = {}) {
  const fill = (name, value) => { if (!onlyEmpty || !field(form, name).value.trim()) field(form, name).value = value || ''; };
  fill('post_office', address.postOffice);
  fill('taluk', address.taluk);
  fill('district', address.district);
  // OrganizationRequest requires city and state (hidden inputs). Laravel's lookup (PincodeController) sets city = the post office name, so that is the fallback
  field(form, 'city').value = address.city || address.postOffice || '';
  field(form, 'state').value = address.state || '';
}

function wirePincodeLookup(form) {
  enhanceAutocomplete(field(form, 'pincode'), {
    search: searchPostOffices,
    onSelect: ({ address }) => fillAddress(form, address),
  });
}

// Before saving: when no suggestion was chosen (the hidden city / state are empty), look the typed pincode up and take the post office
// whose name matches the Post Office field (else the first one). A failed lookup is left to the service's "choose the pincode" message.
export async function completeOrganizationAddress(form) {
  if (field(form, 'city').value.trim() && field(form, 'state').value.trim()) return;
  const pincode = field(form, 'pincode').value.trim();
  if (pincode.length !== PINCODE_LENGTH) return;
  let addresses = [];
  let lookupError = null;
  try {
    addresses = (await organizationService.pincodeAddresses(pincode)) || [];
  } catch (error) {
    lookupError = error;                        // e.g. 503 PINCODE_LOOKUP_FAILED: India Post did not answer the server
  }
  if (addresses.length) {
    const typedPostOffice = field(form, 'post_office').value.trim().toLowerCase();
    const match = addresses.find((address) => (address.postOffice || '').toLowerCase() === typedPostOffice) || addresses[0];
    fillAddress(form, match, { onlyEmpty: true });
  }
  // Address entered by hand (lookup failed): city = the typed post office, as Laravel's lookup maps it
  if (!field(form, 'city').value.trim()) field(form, 'city').value = field(form, 'post_office').value.trim();
  // State has no input of its own (the Blade keeps it hidden and fills it from the pincode lookup), but OrganizationRequest requires it
  if (!field(form, 'state').value.trim()) {
    const reason = lookupError && lookupError.message ? lookupError.message : 'No address was found for this pincode.';
    throw new ApiError({ message: `${reason} The State is filled only from the pincode lookup, so the organization cannot be saved yet. Please try again later.`, code: 'VALIDATION' });
  }
}

// ----- PO expiry and renewal dates (Blade: agreementDates() fills the two hidden inputs) -----
function updateAgreementDates(form) {
  const { poExpiryDate, yearlyRenewalPeriod } = calculateAgreementDates(valueOf(form, 'po_effective_date'), valueOf(form, 'contract_period'));
  field(form, 'expiry_po_date').value = formatDisplayDate(poExpiryDate);
  field(form, 'renewal_period').value = formatDisplayDate(yearlyRenewalPeriod);
}

// ----- Login Page Template: the two background file inputs show for "Login Template1" -----
function showLoginBackgrounds(form) {
  const visible = valueOf(form, 'login_template') === LOGIN_BACKGROUND_TEMPLATE;
  form.querySelector('#loginPageSection').classList.toggle('d-none', !visible);
  form.querySelector('#dashboardPageSection').classList.toggle('d-none', !visible);
}

export function addManagementRow(form) {
  return managementRepeaters.get(form).addRow();
}

export function prepareOrganizationForm(form) {
  applyTypingRules(form);
  enhanceDatePickers(form);
  enhanceFileInputs(form);
  enhanceSelectPickers(form);
  wirePincodeLookup(form);
  form.querySelectorAll('.poc_designation').forEach(wireDesignationAutocomplete);

  ['po_effective_date', 'contract_period'].forEach((name) => ['input', 'change', 'focusout'].forEach((eventName) => field(form, name).addEventListener(eventName, () => updateAgreementDates(form))));
  field(form, 'login_template').addEventListener('change', () => showLoginBackgrounds(form));

  const managementRows = createRepeater({
    container: form.querySelector('#repeater'),
    template: form.ownerDocument.getElementById('managementRowTemplate'),
    addedRowActionsClass: MANAGEMENT_ACTIONS_CLASS,
    onRowAdded: (row) => {
      applyManagementRowRules(row);
      row.querySelectorAll('.management_designation').forEach(wireDesignationAutocomplete);
    },
  });
  managementRepeaters.set(form, managementRows);
  managementRows.addRow();
  return { managementRows };
}

// ----- Form -> service -----
const readManagement = (row) => ({
  id: row.querySelector('[name="management_id[]"]') ? row.querySelector('[name="management_id[]"]').value : '',
  name: row.querySelector('[name="management_name[]"]').value,
  designation: row.querySelector('[name="management_designation[]"]').value,
  mobileNumber: row.querySelector('[name="management_phoneNumber[]"]').value,
  email: row.querySelector('[name="management_email_id[]"]').value,
});

const readPoc = (form, level) => ({
  name: valueOf(form, `poc_name${level}`),
  designation: valueOf(form, `poc_designation${level}`),
  contactNumber: valueOf(form, `poc_phoneNumber${level}`),
  email: valueOf(form, `poc_email_Id${level}`),
});

export function readOrganizationValues(form) {
  updateAgreementDates(form);
  return {
    name: valueOf(form, 'organization_name'),
    pincode: valueOf(form, 'pincode'),
    postOffice: valueOf(form, 'post_office'),
    taluk: valueOf(form, 'taluk'),
    city: valueOf(form, 'city'),
    state: valueOf(form, 'state'),
    country: valueOf(form, 'country'),
    district: valueOf(form, 'district'),
    address: valueOf(form, 'organization_address'),
    mobileNumber: valueOf(form, 'office_mobile_number'),
    officeEmail: valueOf(form, 'office_email_id'),
    landlineNumber: valueOf(form, 'landline_number'),
    websiteUrl: valueOf(form, 'website_url'),
    gstNumber: valueOf(form, 'gst_number'),
    panNumber: valueOf(form, 'pan_number'),
    poSignedDate: valueOf(form, 'po_signed_date'),
    poEffectiveDate: valueOf(form, 'po_effective_date'),
    contractPeriod: valueOf(form, 'contract_period'),
    loginTemplate: valueOf(form, 'login_template'),
    managements: managementRepeaters.get(form).rows().map(readManagement),
    pocs: Array.from({ length: POC_LEVEL_COUNT }, (unused, index) => readPoc(form, index + 1)),
  };
}

export function readOrganizationFiles(form) {
  return Object.fromEntries(Object.entries(FILE_PARTS).map(([inputName, partName]) => {
    const input = field(form, inputName);
    return [partName, input && input.files && input.files[0] ? input.files[0] : undefined];
  }));
}

// ----- Service -> form (edit page) -----
// organizationDetail = OrganizationDetail. Saved attachments (logo, poAttachment, ...) are URLs: the edit page shows them itself; a file input
// left empty is not sent, so the saved one stays.
function setValue(form, name, value) {
  const input = field(form, name);
  if (input) input.value = value === undefined || value === null ? '' : String(value);
}

export function fillOrganizationForm(form, organizationDetail) {
  const detail = organizationDetail;
  setValue(form, 'organization_name', detail.name);
  setValue(form, 'pincode', detail.pincode);
  setValue(form, 'post_office', detail.postOffice);
  setValue(form, 'taluk', detail.taluk);
  setValue(form, 'city', detail.city);
  setValue(form, 'state', detail.state);
  setValue(form, 'country', detail.country);
  setValue(form, 'district', detail.district);
  setValue(form, 'organization_address', detail.address);
  setValue(form, 'office_mobile_number', detail.mobileNumber);
  setValue(form, 'office_email_id', detail.officeEmail);
  setValue(form, 'landline_number', detail.landlineNumber);
  setValue(form, 'website_url', detail.websiteUrl);
  setValue(form, 'gst_number', detail.gstNumber);
  setValue(form, 'pan_number', detail.panNumber);
  setValue(form, 'po_signed_date', formatDisplayDate(detail.poSignedDate));
  setValue(form, 'po_effective_date', formatDisplayDate(detail.poEffectiveDate));
  setValue(form, 'contract_period', detail.contractPeriod);
  updateAgreementDates(form);
  setSelectPickerValue(field(form, 'login_template'), detail.loginTemplate || '');
  showLoginBackgrounds(form);

  const managementRows = managementRepeaters.get(form);
  managementRows.reset();                                           // one empty row, then one row per saved member
  (detail.managements || []).forEach((member, index) => {
    const row = index === 0 ? managementRows.rows()[0] : managementRows.addRow();
    const idInput = row.querySelector('[name="management_id[]"]');
    if (idInput) idInput.value = member.id || '';
    row.querySelector('[name="management_name[]"]').value = member.name || '';
    row.querySelector('[name="management_designation[]"]').value = member.designation || '';
    row.querySelector('[name="management_phoneNumber[]"]').value = member.mobileNumber || '';
    row.querySelector('[name="management_email_id[]"]').value = member.email || '';
  });

  (detail.pocs || []).slice(0, POC_LEVEL_COUNT).forEach((poc, index) => {
    const level = index + 1;
    setValue(form, `poc_name${level}`, poc.name);
    setValue(form, `poc_designation${level}`, poc.designation);
    setValue(form, `poc_phoneNumber${level}`, poc.contactNumber);
    setValue(form, `poc_email_Id${level}`, poc.email);
  });
  enhanceSelectPickers(form);
}
