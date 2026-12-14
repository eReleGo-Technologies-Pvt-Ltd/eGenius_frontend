import { institutionUserService } from '../../../business/configurations/institutionUserService.js';
import { allowOnlyDigits, allowOnlyLetters, clearInvalidOnInput, resetForm, setBusy, validateRequired } from '../../../core/formUtils.js';
import { capitalizeWords } from '../../../core/textUtils.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { enhanceAutocomplete, enhanceDatePickers, enhanceSelectPickers } from '../../components/formPlugins.js';
import { createPostOfficeSearch } from '../../components/postOfficeSearch.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { fillSelectOptions } from '../../components/selectOptions.js';

// Create Superadmin (Blade: Configurations/addSuperadmin). Markup: pages/configurations/create-user.html.
const PINCODE_MIN_LENGTH = 3;                             // Blade: the pincode autocomplete starts at 3 characters
const ADDED_FALLBACK = 'Superadmin added successfully.';
const HIDDEN_ADDRESS_FIELDS = ['city', 'state'];             // filled by the pincode pick; the hidden country keeps its "India"
const SERVER_ERROR_TEXT = 'Server error';                 // Blade: shown when the save request fails

const userForm = document.getElementById('userFrom');
const submitButton = document.getElementById('submit');
const tableMount = document.getElementById('superadminTable');
const { organization, id_institute: institute, gender, staffName, staffMiddleName, staffLastName, staffPhone, pincode } = userForm.elements;

// ----- Typing rules (the Blade's onkeypress filters) -----
[staffName, staffMiddleName, staffLastName].forEach(allowOnlyLetters);
[staffPhone, pincode].forEach(allowOnlyDigits);
clearInvalidOnInput(userForm);
enhanceDatePickers(userForm);

// ----- Dropdowns (the Blade shows the organization and gender texts with PHP ucwords()) -----
const toOptions = (items, labelOf = (item) => item.name) => items.map((item) => ({ value: item.id, label: labelOf(item) }));

async function loadOrganizationsAndGenders() {
  try {
    const [organizations, genders] = await Promise.all([institutionUserService.organizationOptions(), institutionUserService.genderOptions()]);
    fillSelectOptions(organization, toOptions(organizations, (item) => capitalizeWords(item.name)));
    fillSelectOptions(gender, toOptions(genders, (item) => capitalizeWords(item.name)));
  } catch (error) {
    reportError(error);
  }
  enhanceSelectPickers(userForm);
}

// Blade: choosing an organization refills "Default Institution" with that organization's institutes and refreshes the picker.
let instituteRequestId = 0;
organization.addEventListener('change', async (event) => {
  event.preventDefault();
  const requestId = ++instituteRequestId;
  let institutes = [];
  if (organization.value) {
    try {
      institutes = await institutionUserService.instituteOptions(organization.value);
    } catch (error) {
      reportError(error);
    }
  }
  if (requestId !== instituteRequestId) return;           // a newer organization choice is already loading
  fillSelectOptions(institute, toOptions(institutes));
  enhanceSelectPickers(userForm);
});

// ----- Pincode (Blade: /etpl/pincode-address): choosing a post office fills the address fields -----
function fillAddress(address) {
  userForm.elements.post_office.value = address.postOffice || '';
  userForm.elements.city.value = address.city || address.postOffice || '';   // Laravel's lookup sets the city to the post office name
  userForm.elements.taluk.value = address.taluk || '';
  userForm.elements.district.value = address.district || '';
  userForm.elements.state.value = address.state || '';
  if (address.pincode) pincode.value = address.pincode;
}

enhanceAutocomplete(pincode, {
  search: createPostOfficeSearch((code) => institutionUserService.pincodeAddresses(code)),
  onSelect: ({ address }) => fillAddress(address),
  minLength: PINCODE_MIN_LENGTH,
});

// ----- Save Superadmin -----
const readValues = () => ({
  organizationId: organization.value,
  institutionId: institute.value,
  firstName: staffName.value,
  middleName: staffMiddleName.value,
  lastName: staffLastName.value,
  dateOfBirth: userForm.elements.staffDob.value,
  joiningDate: userForm.elements.joiningDate.value,
  genderId: gender.value,
  phone: staffPhone.value,
  email: userForm.elements.staffEmail.value,
  pincode: pincode.value,
  postOffice: userForm.elements.post_office.value,
  taluk: userForm.elements.taluk.value,
  district: userForm.elements.district.value,
  address: userForm.elements.address.value,
  city: userForm.elements.city.value,
  state: userForm.elements.state.value,
  country: userForm.elements.country.value,
});

// Blade: after the success popup the page reloads: empty form, no institutes until an organization is chosen, list from the start.
function resetPage() {
  resetForm(userForm);
  HIDDEN_ADDRESS_FIELDS.forEach((name) => { userForm.elements[name].value = ''; });   // a hidden input keeps its value through reset()
  fillSelectOptions(institute, []);
  enhanceSelectPickers(userForm);
  superadminTable.goToFirstPage();
}

userForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(userForm)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await institutionUserService.create(readValues());
  } catch (error) {
    if (error.network) await popup.error(SERVER_ERROR_TEXT); else reportError(error);   // 409 DUPLICATE is the orange warning, the rest red
    return;
  } finally {
    setBusy(submitButton, false);                         // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || ADDED_FALLBACK);
  resetPage();
});

// ----- Superadmin list (Blade: S.N. | Organization | Staff ID | Name | Role | Phone | Action) -----
const buildRow = (user, serialNumber) => h('tr', '', {},
  createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
  createElement('td', 'text-sm font-weight-normal text-wrap', user.organizationName),
  createElement('td', 'text-sm font-weight-normal', user.staffUid),
  createElement('td', 'text-sm font-weight-normal', capitalizeWords(user.name)),
  createElement('td', 'text-sm font-weight-normal', user.role),
  createElement('td', 'text-sm font-weight-normal text-wrap', user.phone),
  h('td', 'text-center', {}, createElement('span', 'badge badge-pill badge-soft-danger fs-12', 'No Action')));   // the Blade has no edit / view / delete

// Swagger sorts only by createdAt (default), name and staffUid, so Organization, Role and Phone cannot be sorted.
const superadminTable = createDataTable({
  mount: tableMount,
  columns: [
    { label: 'S.N.' },
    { label: 'Organization' },
    { label: 'Staff ID', sortKey: 'staffUid' },
    { label: 'Name', sortKey: 'name' },
    { label: 'Role' },
    { label: 'Phone' },
    { label: 'Action', className: 'text-center' },
  ],
  load: (query) => institutionUserService.list(query),
  renderRow: buildRow,
  searchPlaceholder: 'Superadmin',
  emptyText: 'No superadmins found.',
  onError: reportError,
});

loadOrganizationsAndGenders();
superadminTable.reload();
