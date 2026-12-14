import { paymentReceivedService } from '../../../business/transactions/paymentReceivedService.js';
import { poReceivedService } from '../../../business/transactions/poReceivedService.js';
import { pageUrl } from '../../../core/config.js';
import { reportError } from '../../components/reportError.js';
import { ORGANIZATION_LIST_PAGE, PAYMENT_RECEIVED_TYPE, fillPaymentForm, fillPoForm, mountForm, setBackLink, showTitle, submitPaymentForm, submitPoForm, wirePaymentForm, wirePoForm } from './transactionForm.js';

// Edit Transaction page (Blade: Transactions/editTransaction, route /etpl/edit-transactions/{id}/{type}).
// ?id=<PO received id or payment received id>&type=<poReceived|paymentReceived>   (any other type is a PO received, like the Blade)
// GET the saved record, fill the form, PUT it back; after the success popup the page goes to the organization's Transactions page.

const params = new URLSearchParams(window.location.search);
const transactionId = params.get('id');
const content = document.getElementById('transactionContent');

async function showPaymentReceived() {
  const detail = await paymentReceivedService.get(transactionId);
  const form = mountForm(content, 'paymentReceivedTemplate', 'paymentReceivedForm');
  showTitle(content, detail.organizationName, detail.institutionName);
  setBackLink(content, 'cancelLink', detail.organizationId, detail.institutionId);
  fillPaymentForm(form, detail);
  wirePaymentForm(form);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitPaymentForm(form);
  });
}

async function showPoReceived() {
  const detail = await poReceivedService.get(transactionId);
  const form = mountForm(content, 'poReceivedTemplate', 'poReceivedForm');
  showTitle(content, detail.organizationName, detail.institutionName);
  setBackLink(content, 'cancelLink', detail.organizationId, detail.institutionId);
  fillPoForm(form, detail, { lockPoFor: true });
  wirePoForm(form);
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
