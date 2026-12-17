import { DEFAULT_CERTIFICATE_SIZE, certificateMappingService } from '../../../business/certificates-notifications/certificateMappingService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { initCertificateMappingForm } from './certificateMappingForm.js';
import { reportError } from '../../components/reportError.js';

const form = document.getElementById('certificateMappingForm');
const submitButton = document.getElementById('submit');
const LIST_PAGE = pageUrl('pages/certificates-notifications/institution-certificate-mapping.html');

const mapping = initCertificateMappingForm(form, { portraitSpelling: 'Potrait' });    // the Blade's add page spells it "Potrait"

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await certificateMappingService.create(mapping.read());
  } catch (error) {
    reportError(error);                         // an "already exists" answer (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Certificate mapping added successfully.');
  window.location.replace(LIST_PAGE);
});

async function start() {
  await mapping.optionsReady;
  form.elements.certificate_size.value = DEFAULT_CERTIFICATE_SIZE;     // the Blade selects A4 - Potrait
  enhanceSelectPickers(form);
  // No tokens call here: the API answers 403 "This institute is not available to you" without an institutionId. Tokens load when an institute is chosen.
}

clearInvalidOnInput(form);
start();
