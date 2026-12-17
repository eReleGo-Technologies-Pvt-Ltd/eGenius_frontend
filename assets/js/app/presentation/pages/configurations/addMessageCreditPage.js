import { messageCreditService } from '../../../business/configurations/messageCreditService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { enhanceDatePickers, enhanceSelectPickers, setSelectPickerValue } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { reportError } from '../../components/reportError.js';

const PAGE_URL = pageUrl('pages/configurations/add-message-credit.html');
const LIST_PAGE = pageUrl('pages/configurations/message-credits.html');
const PAID = 'PAID';
const HIDDEN_CLASS = 'd-none';

const institutionId = new URLSearchParams(window.location.search).get('institution');   // the Blade reloads with ?institution=
const searchForm = document.getElementById('searchData');
const institutionSelect = document.getElementById('institution');
const creditSection = document.getElementById('messageCreditSection');
const form = document.getElementById('messageCreditForm');
const submitButton = document.getElementById('submit');
const paidDetails = document.getElementById('paid_details');

// Blade rule: only digits can be typed (onkeypress on Number Of Credits)
const creditsInput = form.elements.number_of_credits;
creditsInput.addEventListener('input', () => { creditsInput.value = creditsInput.value.replace(/\D/g, ''); });

// Credit type PAID shows the payment fields and makes them required
function showPaidDetails() {
  const isPaid = form.elements.credit_type.value === PAID;
  paidDetails.classList.toggle(HIDDEN_CLASS, !isPaid);
  paidDetails.querySelectorAll('input').forEach((input) => { input.required = isPaid; });
  paidDetails.querySelectorAll('.text-danger').forEach((star) => star.classList.toggle(HIDDEN_CLASS, !isPaid));
}
form.elements.credit_type.addEventListener('change', showPaidDetails);

// Choosing an institute reloads the page with it, like the Blade
institutionSelect.addEventListener('change', () => { window.location.href = `${PAGE_URL}?institution=${encodeURIComponent(institutionSelect.value)}`; });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await messageCreditService.add({
      institutionId: form.elements.institutionId.value,
      numberOfCredits: creditsInput.value,
      creditType: form.elements.credit_type.value,
      receivedOn: form.elements.received_on.value,
      amount: form.elements.amount.value,
      transactionId: form.elements.transaction_id.value,
      narration: form.elements.narration.value,
    });
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Message credit added successfully.');
  window.location.replace(LIST_PAGE);
});

async function start() {
  enhanceDatePickers(form);
  try {
    fillSelectOptions(institutionSelect, await messageCreditService.loadInstitutes());
    enhanceSelectPickers(searchForm);
    enhanceSelectPickers(form);
    if (institutionId) {
      setSelectPickerValue(institutionSelect, institutionId);   // after the dropdown is built, so it shows the chosen institute
      creditSection.hidden = false;
      form.elements.institutionId.value = institutionId;
    }
  } catch (error) {
    reportError(error);
  }
}

clearInvalidOnInput(form);
start();
