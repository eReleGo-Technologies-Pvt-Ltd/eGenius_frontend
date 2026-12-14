import { paymentReceivedService } from '../../../business/transactions/paymentReceivedService.js';
import { poReceivedService } from '../../../business/transactions/poReceivedService.js';
import { pageUrl } from '../../../core/config.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { reportError } from '../../components/reportError.js';
import { ORGANIZATION_LIST_PAGE, PAYMENT_RECEIVED_TYPE, fillPaymentForm, fillPoForm, mountForm, setBackLink, showTitle, submitPoForm, wirePoForm } from './transactionForm.js';

// View Transaction page (Blade: Transactions/viewTransaction, route /etpl/transaction-details/{id}/{type}).
// ?id=<PO received id or payment received id>&type=<poReceived|paymentReceived>   (any other type is a PO received, like the Blade)
// A PO received opens read-only with an Edit button that unlocks the form in place (Update sends the same PUT as the edit page);
// the Blade never shows Edit for a payment received, so that form stays read-only with a Close link.

const params = new URLSearchParams(window.location.search);
const transactionId = params.get('id');
const content = document.getElementById('transactionContent');

// Blade: #editButton / #closeButton switch the PO received form between reading and editing.
function setEditing(form, editing) {
  form.querySelectorAll('.selectEditable').forEach((select) => select.classList.toggle('disabled', !editing));
  enhanceSelectPickers(form);
  form.querySelectorAll('.editable').forEach((input) => { input.readOnly = !editing; });
  form.querySelector('#editableAttachment').classList.toggle('d-none', !editing);
  form.querySelector('#defaultAttachment').classList.toggle('d-none', editing);
  form.querySelector('.editButtonDiv').classList.toggle('d-none', editing);
  form.querySelector('.addButtonDiv').classList.toggle('d-none', !editing);
}

async function showPaymentReceived() {
  const detail = await paymentReceivedService.get(transactionId);
  const form = mountForm(content, 'paymentReceivedTemplate', 'paymentReceivedForm');
  showTitle(content, detail.organizationName, detail.institutionName);
  setBackLink(content, 'closeLink', detail.organizationId, detail.institutionId);
  fillPaymentForm(form, detail);
}

async function showPoReceived() {
  const detail = await poReceivedService.get(transactionId);
  const form = mountForm(content, 'poReceivedTemplate', 'poReceivedForm');
  showTitle(content, detail.organizationName, detail.institutionName);
  setBackLink(content, 'cancelLink', detail.organizationId, detail.institutionId);
  fillPoForm(form, detail);
  wirePoForm(form);
  form.querySelector('#editButton').addEventListener('click', () => setEditing(form, true));
  form.querySelector('#closeButton').addEventListener('click', () => setEditing(form, false));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitPoForm(form);
  });
}

async function start() {
  if (!transactionId) { window.location.replace(pageUrl(ORGANIZATION_LIST_PAGE)); return; }     // the Laravel route needs an id
  try {
    await (params.get('type') === PAYMENT_RECEIVED_TYPE ? showPaymentReceived() : showPoReceived());
  } catch (error) {
    reportError(error);                                                                          // 404: the PO / payment is missing or deleted
  }
}

start();
