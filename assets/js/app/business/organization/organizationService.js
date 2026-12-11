import { toApiDate } from '../../core/dateUtils.js';
import { ApiError } from '../../core/errors.js';
import { organizationApi } from '../../data/organization/organizationApi.js';
import { organizationLookupApi } from '../../data/organization/organizationLookupApi.js';

// Add / edit organization (Blade: addOrganizationInstitution / editOrganizationInstitution). Swagger: OrganizationRequest.
//   values = { name, pincode, postOffice, taluk, city, state, country, district, address, mobileNumber, officeEmail, landlineNumber,
//              websiteUrl, gstNumber, panNumber, poSignedDate, poEffectiveDate, contractPeriod, loginTemplate,
//              managements: [{ id, name, designation, mobileNumber, email }], pocs: [level 1, 2, 3 of { name, designation, contactNumber, email }] }
//   dates are typed as DD/MM/YYYY; files = { logo, poAttachment, gstAttachment, panAttachment, registrationCertificate, cancelledCheque, loginPageAttachment, dashboardPageAttachment }

const MAX_NAME_LENGTH = 255;                        // Swagger: OrganizationRequest.name maxLength
const PINCODE_PATTERN = /^[0-9]{6}$/;               // Blade: minLength / maxlength 6, digits only
const PHONE_PATTERN = /^[0-9]{10}$/;                // Blade: minlength / maxlength 10, digits only
const LANDLINE_PATTERN = /^[0-9]{1,15}$/;           // Blade: digits only, maxlength 15
const GST_LENGTH = 15;                              // Blade: minlength / maxlength 15
const PAN_LENGTH = 10;                              // Blade: minlength / maxlength 10
const LETTERS_AND_DIGITS = /^[0-9A-Za-z]+$/;        // Swagger (institutions): GST / PAN are alphanumerics
const CONTRACT_PERIOD_PATTERN = /^[0-9]+$/;         // Blade: digits only
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Swagger: format "email" (the Blade: type="email")
const RENEWAL_MONTHS_BEFORE_EXPIRY = 3;             // Blade: the renewal date is 3 months before the PO expiry date
const POC_LEVEL_COUNT = 3;
const REQUIRED_POC_LEVELS = 1;                      // Blade: only Level 1 is required

const POC_FIELDS = Object.freeze({ name: 'Name', designation: 'Designation', contactNumber: 'Phone No', email: 'Email ID' });
const MANAGEMENT_FIELDS = Object.freeze({ name: 'Name', designation: 'Designation', mobileNumber: 'Phone No', email: 'Email ID' });

const text = (value) => String(value ?? '').trim();

// PO expiry = PO effective date + contract period (years); renewal = 3 months before the expiry (the Blade's agreementDates()).
// Returns { poExpiryDate, yearlyRenewalPeriod } as yyyy-MM-dd, or empty strings while the date or the period is not valid.
export function calculateAgreementDates(poEffectiveDate, contractPeriod) {
  const effective = toApiDate(poEffectiveDate);
  const years = text(contractPeriod) === '' ? 0 : Number(contractPeriod);          // Blade: an empty period counts as 0
  if (!effective || !Number.isInteger(years) || years < 0) return { poExpiryDate: '', yearlyRenewalPeriod: '' };
  const expiry = new Date(`${effective}T00:00:00Z`);
  expiry.setUTCFullYear(expiry.getUTCFullYear() + years);
  const renewal = new Date(expiry);
  renewal.setUTCMonth(renewal.getUTCMonth() - RENEWAL_MONTHS_BEFORE_EXPIRY);
  return { poExpiryDate: expiry.toISOString().slice(0, 10), yearlyRenewalPeriod: renewal.toISOString().slice(0, 10) };
}

function validateContact(contact, labels, owner) {
  const missing = Object.keys(labels).find((field) => !text(contact[field]));
  if (missing) return `${owner}: ${labels[missing]} is required.`;
  const phone = text(contact.contactNumber ?? contact.mobileNumber);
  if (!PHONE_PATTERN.test(phone)) return `${owner}: Phone No must have exactly 10 digits.`;
  if (!EMAIL_PATTERN.test(text(contact.email))) return `${owner}: please enter a valid Email ID.`;
  return null;
}

const isPocLevelEmpty = (poc) => Object.keys(POC_FIELDS).every((field) => !text(poc[field]));

function validatePocs(pocs) {
  for (let level = 1; level <= POC_LEVEL_COUNT; level += 1) {
    const poc = pocs[level - 1] || {};
    if (level > REQUIRED_POC_LEVELS && isPocLevelEmpty(poc)) continue;      // Levels 2 and 3 are optional, but a started level must be complete
    const message = validateContact(poc, POC_FIELDS, `POC Level ${level}`);
    if (message) return message;
  }
  return null;
}

function validateManagements(managements) {
  if (!managements.length) return 'Management Details: add at least one member.';
  for (let index = 0; index < managements.length; index += 1) {
    const message = validateContact(managements[index], MANAGEMENT_FIELDS, `Management Details row ${index + 1}`);
    if (message) return message;
  }
  return null;
}

// Blade rules (required stars, minlength / maxlength, type=email, digits) + Swagger OrganizationRequest (required fields, formats).
function validate(values, files, { isCreate }) {
  if (!text(values.name)) return 'Organization/Trust is required.';
  if (text(values.name).length > MAX_NAME_LENGTH) return `Organization/Trust can have at most ${MAX_NAME_LENGTH} characters.`;
  if (!PINCODE_PATTERN.test(text(values.pincode))) return 'Pincode must have exactly 6 digits.';
  if (!text(values.postOffice)) return 'Post Office is required.';
  if (!text(values.taluk)) return 'City/Taluk is required.';
  if (!text(values.district)) return 'District is required.';
  if (!text(values.city) || !text(values.state) || !text(values.country)) return 'Please choose the pincode from the address suggestions.';   // Swagger requires city, state and country (the Blade fills them with the pincode)
  if (!text(values.address)) return 'Address is required.';
  if (!PHONE_PATTERN.test(text(values.mobileNumber))) return 'Mobile Number must have exactly 10 digits.';
  if (!text(values.officeEmail)) return 'Office Email ID is required.';
  if (!EMAIL_PATTERN.test(text(values.officeEmail))) return 'Please enter a valid Office Email ID.';
  if (text(values.landlineNumber) && !LANDLINE_PATTERN.test(text(values.landlineNumber))) return 'Landline No can have up to 15 digits.';
  if (!text(values.websiteUrl)) return 'Website URL is required.';
  const gst = text(values.gstNumber);
  if (gst && (gst.length !== GST_LENGTH || !LETTERS_AND_DIGITS.test(gst))) return `GST Number must have exactly ${GST_LENGTH} letters or digits.`;
  const pan = text(values.panNumber);
  if (pan && (pan.length !== PAN_LENGTH || !LETTERS_AND_DIGITS.test(pan))) return `PAN Number must have exactly ${PAN_LENGTH} letters or digits.`;
  if (!text(values.poSignedDate)) return 'PO Date is required.';
  if (!toApiDate(values.poSignedDate)) return 'PO Date is not a valid date (DD/MM/YYYY).';
  if (!text(values.poEffectiveDate)) return 'PO Effective Date is required.';
  if (!toApiDate(values.poEffectiveDate)) return 'PO Effective Date is not a valid date (DD/MM/YYYY).';
  if (!text(values.contractPeriod)) return 'Contract Period(In Years) is required.';
  if (!CONTRACT_PERIOD_PATTERN.test(text(values.contractPeriod))) return 'Contract Period(In Years) must be a whole number.';
  const managementMessage = validateManagements(values.managements || []);
  if (managementMessage) return managementMessage;
  const pocMessage = validatePocs(values.pocs || []);
  if (pocMessage) return pocMessage;
  if (isCreate && !(files && files.logo)) return 'Org Logo is required.';           // Swagger: 400 FILE_REQUIRED
  return null;
}

// The Blade keeps only the host of the website (no http(s):// and no path).
const toWebsiteHost = (url) => text(url).replace(/^https?:\/\//, '').split('/')[0];

// Swagger: OrganizationRequest. Optional texts are sent as '' (an empty text clears them on edit); a management with an id is edited, one without is added.
function toPayload(values) {
  const { poExpiryDate, yearlyRenewalPeriod } = calculateAgreementDates(values.poEffectiveDate, values.contractPeriod);
  return {
    name: text(values.name),
    address: text(values.address),
    pincode: Number(text(values.pincode)),
    postOffice: text(values.postOffice),
    country: text(values.country),
    state: text(values.state),
    district: text(values.district),
    taluk: text(values.taluk),
    city: text(values.city),
    officeEmail: text(values.officeEmail),
    mobileNumber: text(values.mobileNumber),
    landlineNumber: text(values.landlineNumber),
    pocs: (values.pocs || []).filter((poc, index) => index < REQUIRED_POC_LEVELS || !isPocLevelEmpty(poc)).map((poc) => ({
      name: text(poc.name),
      designation: text(poc.designation),
      contactNumber: text(poc.contactNumber),
      email: text(poc.email),
    })),
    managements: (values.managements || []).map((member) => ({
      ...(text(member.id) ? { id: text(member.id) } : {}),
      name: text(member.name),
      designation: text(member.designation),
      mobileNumber: text(member.mobileNumber),
      email: text(member.email),
    })),
    websiteUrl: toWebsiteHost(values.websiteUrl),
    gstNumber: text(values.gstNumber).toUpperCase(),         // the Blade shows both in capitals
    panNumber: text(values.panNumber).toUpperCase(),
    loginTemplate: text(values.loginTemplate) || null,
    poSignedDate: toApiDate(values.poSignedDate),
    poEffectiveDate: toApiDate(values.poEffectiveDate),
    contractPeriod: text(values.contractPeriod),
    poExpiryDate: poExpiryDate || null,
    yearlyRenewalPeriod: yearlyRenewalPeriod || null,
  };
}

function checked(values, files, options) {
  const message = validate(values, files, options);
  if (message) throw new ApiError({ message, code: 'VALIDATION' });
  return toPayload(values);
}

export const organizationService = {
  get: (id) => organizationApi.get(id),                                                  // OrganizationDetail
  create: (values, files) => organizationApi.create(checked(values, files, { isCreate: true }), files),            // { data: new id, message }; 409 DUPLICATE
  update: (id, values, files) => organizationApi.update(id, checked(values, files, { isCreate: false }), files),   // { data, message }; a file not sent keeps the saved one
  pincodeAddresses: (pincode) => organizationLookupApi.pincodeAddresses(pincode),       // [{ postOffice, city, taluk, district, state, pincode }]
  removeManagement: (id) => organizationLookupApi.removeManagement(id),                // { message }; the delete button of a saved management row (edit page)
  designations: (term) => organizationApi.designations(term),                            // [{ id, name }]
  calculateAgreementDates,
};
