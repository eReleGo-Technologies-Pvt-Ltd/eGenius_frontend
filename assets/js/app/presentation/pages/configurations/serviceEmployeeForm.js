import { serviceEmployeeService } from '../../../business/configurations/serviceEmployeeService.js';
import { allowOnlyDigits } from '../../../core/formUtils.js';
import { capitalizeWords } from '../../../core/textUtils.js';
import { enhanceSelectPickers, setSelectPickerValue } from '../../components/formPlugins.js';
import { fillSelectOptions } from '../../components/selectOptions.js';

// What the Add Employee and Edit Employee pages share: the two dropdowns, the form <-> service values, the phone digits rule.
// The Blade shows both dropdown texts with PHP ucwords().
export const EMPLOYEE_LIST_PAGE = 'pages/configurations/service-employee.html';
export const EMPLOYEE_EDIT_PAGE = 'pages/configurations/edit-service-employee.html';

export function prepareEmployeeForm(form) {
  allowOnlyDigits(form.elements.employee_phone);
}

// Fills "Reporting Manager" and "Employee Role" from the two option endpoints (the Blade fills them from the controller).
export async function loadEmployeeOptions(form) {
  const [roles, managers] = await Promise.all([serviceEmployeeService.roleOptions(), serviceEmployeeService.reportingManagerOptions()]);
  fillSelectOptions(form.elements.employee_role, roles.map((role) => ({ value: role.id, label: capitalizeWords(role.name || role.label) })));
  fillSelectOptions(form.elements.reporting_manager, managers.map((manager) => ({ value: manager.id, label: capitalizeWords(manager.name) })));
  enhanceSelectPickers(form);                  // start bootstrap-select now, so a value set later is shown
}

export const refreshEmployeeSelects = (form) => enhanceSelectPickers(form);

export const readEmployeeValues = (form) => ({
  name: form.elements.employee_name.value,
  middleName: form.elements.employee_middle_name.value,
  lastName: form.elements.employee_last_name.value,
  employeeId: form.elements.employee_id.value,
  roleId: form.elements.employee_role.value,
  reportingManagerId: form.elements.reporting_manager.value,
  email: form.elements.email.value,
  phone: form.elements.employee_phone.value,
});

// record = ServiceEmployeeDetail; the options must already be in the dropdowns.
export function fillEmployeeForm(form, record) {
  form.elements.employee_name.value = record.name || '';
  form.elements.employee_middle_name.value = record.middleName || '';
  form.elements.employee_last_name.value = record.lastName || '';
  form.elements.employee_id.value = record.employeeId || '';
  setSelectPickerValue(form.elements.employee_role, record.roleId || '');
  setSelectPickerValue(form.elements.reporting_manager, record.reportingManagerId || '');
  form.elements.email.value = record.email || '';
  form.elements.employee_phone.value = record.phone || '';
  refreshEmployeeSelects(form);
}
