import { serviceEmployeeService } from '../../../business/configurations/serviceEmployeeService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { EMPLOYEE_LIST_PAGE, fillEmployeeForm, loadEmployeeOptions, prepareEmployeeForm, readEmployeeValues, refreshEmployeeSelects } from './serviceEmployeeForm.js';

const UPDATED_FALLBACK = 'Employee updated successfully.';
const NOT_FOUND_MESSAGE = 'Employee not found.';

const employeeForm = document.getElementById('employeeForm');
const submitButton = document.getElementById('submit');
const listPage = pageUrl(EMPLOYEE_LIST_PAGE);
const employeeRecordId = new URLSearchParams(window.location.search).get('id');     // the Blade route is /etpl/service-employee/{id}

// The Blade has no letters-only rule on the names of the edit page, only the phone digits rule.
prepareEmployeeForm(employeeForm);
clearInvalidOnInput(employeeForm);

employeeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(employeeForm)) return;
  setBusy(submitButton, true, 'Updating...');
  let result;
  try {
    result = await serviceEmployeeService.update(employeeRecordId, readEmployeeValues(employeeForm));
  } catch (error) {
    reportError(error);                         // an "already exists" answer (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || UPDATED_FALLBACK);
  window.location.replace(listPage);
});

async function start() {
  if (!employeeRecordId) { await popup.error(NOT_FOUND_MESSAGE); window.location.replace(listPage); return; }
  try {
    const [record] = await Promise.all([serviceEmployeeService.get(employeeRecordId), loadEmployeeOptions(employeeForm)]);   // options must exist before a value is selected
    fillEmployeeForm(employeeForm, record);
  } catch (error) {
    reportError(error);
    refreshEmployeeSelects(employeeForm);
  }
}

start();
