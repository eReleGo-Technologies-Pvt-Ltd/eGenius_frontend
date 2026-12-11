import { createCrudService } from '../createCrudService.js';
import { serviceEmployeeApi } from '../../data/configurations/serviceEmployeeApi.js';

const MAX_TEXT_LENGTH = 255;              // Swagger: ServiceEmployeeRequest text fields maxLength
const MAX_ID_LENGTH = 36;                 // Swagger: roleId / reportingManagerId maxLength
const PHONE_PATTERN = /^[0-9]{10}$/;      // Swagger: phone pattern (the Blade: minlength / maxlength 10, digits only)
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // Swagger: email format "email" (the Blade: type="email")

const TEXT_FIELDS = Object.freeze({ name: 'First Name', middleName: 'Middle Name', lastName: 'Last Name', employeeId: 'Employee ID', email: 'Email ID' });

// values: { name, middleName, lastName, employeeId, roleId, reportingManagerId, email, phone } (the page reads them from the form)
function validate(values) {
  if (!values.name) return 'First Name is required.';
  if (!values.employeeId) return 'Employee ID is required.';
  if (!values.roleId) return 'Employee Role is required.';       // Swagger requires roleId (the Blade does not mark it)
  if (!values.phone) return 'Mobile Number is required.';
  if (!values.email) return 'Email ID is required.';
  const tooLong = Object.keys(TEXT_FIELDS).find((field) => values[field].length > MAX_TEXT_LENGTH);
  if (tooLong) return `${TEXT_FIELDS[tooLong]} can have at most ${MAX_TEXT_LENGTH} characters.`;
  if (values.roleId.length > MAX_ID_LENGTH || values.reportingManagerId.length > MAX_ID_LENGTH) return 'Please choose the role and reporting manager from the list.';
  if (!PHONE_PATTERN.test(values.phone)) return 'Mobile Number must have exactly 10 digits.';
  if (!EMAIL_PATTERN.test(values.email)) return 'Please enter a valid Email ID.';
  return null;
}

const FIELD_NAMES = ['name', 'middleName', 'lastName', 'employeeId', 'roleId', 'reportingManagerId', 'email', 'phone'];
const normalize = (values) => Object.fromEntries(FIELD_NAMES.map((field) => [field, String(values[field] ?? '').trim()]));

// Swagger: ServiceEmployeeRequest { name*, middleName, lastName, employeeId*, roleId*, reportingManagerId, email*, phone* } for create and update.
// Middle / last name are always sent (an empty text clears them on edit); no reporting manager is sent as null.
// There is no password field: the server sets a random one and mails the employee a link.
const toPayload = (values) => ({
  name: values.name,
  middleName: values.middleName,
  lastName: values.lastName,
  employeeId: values.employeeId,
  roleId: values.roleId,
  reportingManagerId: values.reportingManagerId || null,
  email: values.email,
  phone: values.phone,
});

const crud = createCrudService(serviceEmployeeApi, { validate, toPayload });

export const serviceEmployeeService = {
  list: (params) => crud.list(params),            // Swagger: page, size, sort (name, employeeId, email, createdAt), search
  get: (id) => crud.get(id),                      // ServiceEmployeeDetail (name, middleName, lastName, ..., roleId, reportingManagerId, status)
  create: (values) => crud.create(normalize(values)),
  update: (id, values) => crud.update(id, normalize(values)),
  remove: (id) => crud.remove(id),                // soft delete; 400 SELF_CHANGE for your own account
  deleted: (params) => crud.deleted(params),      // same rows as list; sort: name, employeeId, email, createdAt
  restore: (id) => crud.restore(id),              // { data, message }; 409 EMAIL_TAKEN
  restoreAll: () => crud.restoreAll(),            // { data: { restored, skipped }, message }
  toggleStatus: (id) => serviceEmployeeApi.toggleStatus(id),   // { data: new status, message }
  roleOptions: () => serviceEmployeeApi.roleOptions(),                       // [{ id, label, name }]
  reportingManagerOptions: () => serviceEmployeeApi.reportingManagerOptions(), // [{ id, name, employeeId }]
};
