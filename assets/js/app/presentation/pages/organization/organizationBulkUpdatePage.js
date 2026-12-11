import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { organizationBulkUpdateService } from '../../../business/organization/organizationBulkUpdateService.js';
import { createElement } from '../../components/dom.js';
import { saveBlob } from '../../components/fileDownload.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

const POPUP_BY_SIGNAL = { success: popup.success, partial: popup.warning, error: popup.error };

const form = document.getElementById('organizationBulkUpdateForm');
const fileInput = document.getElementById('bulk_update_file');
const submitButton = document.getElementById('submit');
const errorBox = document.getElementById('bulkUpdateErrors');
const errorList = document.getElementById('bulkUpdateErrorList');
const sampleLink = document.getElementById('downloadSample');

if (window.jQuery && window.jQuery.fn.dropify) window.jQuery('.bulk_update_file').dropify();   // same file box as the Blade
clearInvalidOnInput(form);

function showRowErrors(errors) {
  errorList.replaceChildren(...errors.map((message) => createElement('li', '', message)));
  errorBox.classList.toggle('d-none', !errors.length);
}

sampleLink.addEventListener('click', async (event) => {
  event.preventDefault();                       // a plain link would not send the bearer token
  try {
    const { blob, fileName } = await organizationBulkUpdateService.downloadSample();
    saveBlob(blob, fileName);
  } catch (error) {
    reportError(error);
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Submitting...');
  showRowErrors([]);
  let result;
  try {
    result = await organizationBulkUpdateService.upload(fileInput.files[0]);
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);               // release the button before the popup waits for OK
  }
  showRowErrors(result.errors);
  await POPUP_BY_SIGNAL[result.signal](result.message);
});
