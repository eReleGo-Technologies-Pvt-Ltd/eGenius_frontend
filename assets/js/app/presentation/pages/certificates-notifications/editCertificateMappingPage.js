import { certificateMappingService } from '../../../business/certificates-notifications/certificateMappingService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { popup } from '../../components/popup.js';
import { LOADED_TOKEN_STYLE, initCertificateMappingForm } from './certificateMappingForm.js';
import { reportError } from '../../components/reportError.js';
import { initEditToggle } from '../templates/templateFormBehaviour.js';

const mappingId = new URLSearchParams(window.location.search).get('id');       // the Blade route is /etpl/institution-certificate-mapping/{id}
const LIST_PAGE = pageUrl('pages/certificates-notifications/institution-certificate-mapping.html');

const form = document.getElementById('certificateMappingForm');
const submitButton = document.getElementById('submit');

const mapping = initCertificateMappingForm(form, { portraitSpelling: 'Portrait' });    // the Blade's edit page spells it "Portrait"
const { setEditing } = initEditToggle({ form, editor: mapping.editor });

let savedSerialNumberFormat;                    // not on the form: sent back as it was loaded, so an update does not clear it

// ----- Update -----
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Updating...');
  let result;
  try {
    result = await certificateMappingService.update(mappingId, { ...mapping.read(), serialNumberFormat: savedSerialNumberFormat });
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Certificate mapping updated successfully.');
  window.location.replace(LIST_PAGE);
});

async function start() {
  if (!mappingId) { await popup.error('Certificate mapping not found.'); window.location.replace(LIST_PAGE); return; }
  try {
    const [record] = await Promise.all([certificateMappingService.get(mappingId), mapping.optionsReady]);   // dropdown options must exist before a value is selected
    form.elements.certificateMappingId.value = record.id;
    savedSerialNumberFormat = record.serialNumberFormat;
    mapping.show(record);
    await mapping.refreshTokens(record.institutionId, { entityStyle: LOADED_TOKEN_STYLE, manual: true });
    setEditing(false);
  } catch (error) {
    reportError(error);
  }
}

clearInvalidOnInput(form);
start();
