import { createCrudService } from '../createCrudService.js';
import { institutionUserApi } from '../../data/configurations/institutionUserApi.js';
import { organizationLookupApi } from '../../data/organization/organizationLookupApi.js';
import { toApiDate } from '../../core/dateUtils.js';

const MAX_TEXT_LENGTH = 255;              // Swagger: InstitutionUserRequest text fields maxLength
const PHONE_PATTERN = /^[0-9]{10}$/;      // Swagger: phone pattern (the Blade: minlength / maxlength 10, digits only)
const PINCODE_PATTERN = /^[0-9]{6}$/;     // Swagger: pincode pattern (the Blade: minLength / maxlength 6, digits only)
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // Swagger: email format "email" (the Blade: type="email")
const DEFAULT_COUNTRY = 'India';          // the Blade's hidden #country value

const TEXT_FIELDS = Object.freeze({
  firstName: 'First Name', middleName: 'Middle Name', lastName: 'Last Name', email: 'Email ID', postOffice: 'Post Office',
  taluk: 'City/Taluk', district: 'District', address: 'Address', city: 'City', state: 'State', country: 'Country',
});

const FIELD_NAMES = [
  'organizationId', 'institutionId', 'firstName', 'middleName', 'lastName', 'dateOfBirth', 'joiningDate', 'genderId',
  'phone', 'email', 'pincode', 'postOffice', 'taluk', 'district', 'address', 'city', 'state', 'country',
];
const normalize = (values) => Object.fromEntries(FIELD_NAMES.map((field) => [field, String(values[field] ?? '').trim()]));

// values: the form's fields, the two dates as shown (DD/MM/YYYY). The page marks the starred fields as required; what is checked here are the
// formats the Blade's parsley rules and the Swagger patterns have. The name patterns (one word) and the last name (required by Swagger, not
// starred in the Blade) are left to the server's answer, as agreed.
function validate(values) {
  const tooLong = Object.keys(TEXT_FIELDS).find((field) => String(values[field] ?? '').trim().length > MAX_TEXT_LENGTH);
  if (tooLong) return `${TEXT_FIELDS[tooLong]} can have at most ${MAX_TEXT_LENGTH} characters.`;
  if (!toApiDate(String(values.dateOfBirth ?? '').trim())) return 'Please enter the Date Of Birth as DD/MM/YYYY.';
  if (!toApiDate(String(values.joiningDate ?? '').trim())) return 'Please enter the Date Of Joining as DD/MM/YYYY.';
  if (!PHONE_PATTERN.test(String(values.phone ?? '').trim())) return 'Phone must have exactly 10 digits.';
  if (!EMAIL_PATTERN.test(String(values.email ?? '').trim())) return 'Please enter a valid Email ID.';
  if (!PINCODE_PATTERN.test(String(values.pincode ?? '').trim())) return 'Pincode must have exactly 6 digits.';
  return null;
}

// Swagger: InstitutionUserRequest { organizationId*, institutionId*, firstName*, middleName, lastName*, dateOfBirth* (yyyy-MM-dd), joiningDate* (yyyy-MM-dd),
// genderId*, phone*, email*, pincode*, postOffice*, taluk*, district*, address*, city, state, country }. The role (superadmin) and category (TEACHING)
// are set by the server, so the Blade's hidden staffRoll / staffCategory / staffSubcategory are not sent.
const toPayload = (values) => ({
  ...values,
  dateOfBirth: toApiDate(values.dateOfBirth),
  joiningDate: toApiDate(values.joiningDate),
  country: values.country || DEFAULT_COUNTRY,
});

const crud = createCrudService(institutionUserApi, { validate, toPayload });

export const institutionUserService = {
  list: (params) => crud.list(params),            // Swagger: page, size, sort (createdAt, name, staffUid), search -> InstitutionUserRow
  create: (values) => crud.create(normalize(values)),   // { data, message }; 409 DUPLICATE, 400 BAD_INSTITUTE / BAD_GENDER, 403 ORGANIZATION_NOT_ALLOWED
  organizationOptions: () => institutionUserApi.organizationOptions(),        // [{ id, name }]
  instituteOptions: (organizationId) => institutionUserApi.instituteOptions(organizationId),   // [{ id, name }]
  genderOptions: () => institutionUserApi.genderOptions(),                    // [{ id, name }]
  pincodeAddresses: (pincode) => organizationLookupApi.pincodeAddresses(pincode),   // [{ postOffice, city, taluk, district, state, pincode }]
};
