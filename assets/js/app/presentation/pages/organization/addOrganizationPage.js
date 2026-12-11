import { organizationService } from '../../../business/organization/organizationService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { completeOrganizationAddress, organizationEditUrl, prepareOrganizationForm, readOrganizationFiles, readOrganizationValues } from './organizationForm.js';

const ADDED_FALLBACK = 'Organization added successfully.';

const organizationForm = document.getElementById('organizationForm');
const submitButton = document.getElementById('submit');

prepareOrganizationForm(organizationForm);
clearInvalidOnInput(organizationForm);

organizationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(organizationForm)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    await completeOrganizationAddress(organizationForm);   // fills the hidden city / state when no pincode suggestion was chosen
    result = await organizationService.create(readOrganizationValues(organizationForm), readOrganizationFiles(organizationForm));
  } catch (error) {
    reportError(error);                         // an "already exists" answer (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || ADDED_FALLBACK);
  window.location.replace(pageUrl(organizationEditUrl(result.data)));     // Blade: /etpl/organization/{id}/{id}
});
