import { paymentReceivedService } from '../../../business/transactions/paymentReceivedService.js';
import { poReceivedService } from '../../../business/transactions/poReceivedService.js';
import { DATE_TIME_PICKER_FORMAT } from '../../../business/transactions/transactionDates.js';
import { pageUrl } from '../../../core/config.js';
import { allowOnlyDecimal, allowOnlyDigits, clearInvalidOnInput, setBusy, showFieldError, showSelectTitles, validateRequired } from '../../../core/formUtils.js';
import { enhanceDatePickers, enhanceFileInputs, enhanceSelectPickers, setSelectPickerValue } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

// Forms shared by the view page (Blade: Transactions/viewTransaction), the edit page (Transactions/editTransaction) and the add forms of the Transactions page
// (Transactions/transaction: #paymentReceivedForm / #poReceivedForm under the radio pair) of a PO received and a payment received.
// The markup lives in the page (a <template> or the page itself); this module fills it, wires the Blade's calculations and sends the update (or, in add mode, the new record).
// Add mode: pass `add = { organizationId, institutionId }` to the submit functions; the page is reloaded after the success popup, as the Blade does (location.reload()).

export const TRANSACTIONS_PAGE = 'pages/transactions/transaction.html';
export const ORGANIZATION_LIST_PAGE = 'pages/organization/organization.html';
export const PAYMENT_RECEIVED_TYPE = 'paymentReceived';       // Laravel route /etpl/transaction-details/{id}/{type}: anything else is a PO received

const UPDATED_FALLBACK = 'Data updated successfully!';        // Laravel: TransactionService::updatePaymentReceived / updateTransactionPOReceived
const UPDATE_BUSY_LABEL = 'Updating...';
const ADDED_FALLBACK = 'Data inserted successfully!';          // Laravel: TransactionService::addPaymentReceived / addTransactionPOReceived
const ADD_BUSY_LABEL = 'Submitting...';
const DATE_TIME_OPTIONS = { format: DATE_TIME_PICKER_FORMAT };
const NEW_DUE_DATE_OPTIONS = { ...DATE_TIME_OPTIONS, selector: '.dueDate' };
const PRODUCT_ERP = 'ERP';
const PRODUCT_UPSELLING = 'UPSELLING';

const AMOUNT_INPUTS = '#net_contract_value, #po_received_gst, .installment_amount, .gst';   // the PO form's amounts that take the size guard

const field = (form, id) => form.querySelector(`#${id}`);
const templateOf = (id) => document.getElementById(id).content;
const ucwords = (value) => String(value || '').replace(/(^|\s)(\S)/g, (match, space, letter) => space + letter.toUpperCase());   // PHP ucwords

// Blade: url('/etpl/transactions?id_organization=..&id_institution=..')
export function transactionsPageUrl(organizationId, institutionId) {
  const query = new URLSearchParams({ id_organization: organizationId || '', id_institution: institutionId || '' });
  return `${pageUrl(TRANSACTIONS_PAGE)}?${query}`;
}

// Copies a page template into the card and returns the form inside it.
export function mountForm(container, templateId, formId) {
  container.replaceChildren(templateOf(templateId).cloneNode(true));
  const form = field(container, formId);
  clearInvalidOnInput(form);                                     // Parsley triggerAfterFailure: a failed field is checked again while typing
  return form;
}

export function showTitle(container, organizationName, institutionName) {
  field(container, 'transactionTitle').textContent = `${ucwords(organizationName)} | ${ucwords(institutionName)}`;
}

// The Cancel / Close link goes back to the Transactions page of the organization and institution.
export function setBackLink(container, linkId, organizationId, institutionId) {
  field(container, linkId).href = transactionsPageUrl(organizationId, institutionId);
}

// ----- Payment received -----
export function fillPaymentForm(form, detail) {
  form.elements.paymentReceivedId.value = detail.id;
  form.elements.organizationId.value = detail.organizationId || '';
  form.elements.institutionId.value = detail.institutionId || '';
  form.elements.paid_date.value = detail.paidDate || '';
  form.elements.amount.value = detail.amount ?? '';
  form.elements.bank_narration.value = detail.bankNarration || '';
  form.elements.payment_received_remarks.value = detail.remarks || '';
  if (form.elements.tds) {                                                  // the view page has no TDS / Final Amount (Blade)
    form.elements.tds.value = detail.tds ? String(detail.tds) : '';        // Laravel keeps no TDS as empty
    form.elements.final_amount.value = detail.finalAmount ?? '';
  }
  enhanceSelectPickers(form);
  setSelectPickerValue(form.elements.received_by, detail.receivedBy || '');
  setSelectPickerValue(form.elements.payment_received_for, detail.paymentReceivedFor || '');
  enhanceDatePickers(form, DATE_TIME_OPTIONS);
}

// Blade (edit page): Final Amount = Amount + TDS while typing; only digits and dots can be typed.
export function wirePaymentForm(form) {
  form.querySelectorAll('.allow_decimal').forEach(allowOnlyDecimal);
  form.querySelectorAll('#amount, #tds').forEach((input) => input.addEventListener('input', () => {
    form.elements.final_amount.value = paymentReceivedService.calculateFinalAmount(form.elements.amount.value, form.elements.tds.value);
  }));
}

export function readPaymentValues(form) {
  return {
    paidDate: form.elements.paid_date.value,
    amount: form.elements.amount.value,
    tds: form.elements.tds ? form.elements.tds.value : '',
    bankNarration: form.elements.bank_narration.value,
    remarks: form.elements.payment_received_remarks.value,
    receivedBy: form.elements.received_by.value,
    paymentReceivedFor: form.elements.payment_received_for.value,
  };
}

// Blade: #paymentReceivedForm submit -> success popup, then back to the Transactions page (add mode: the page is reloaded, ledger included).
export async function submitPaymentForm(form, add = null) {
  if (!validateRequired(form)) return;
  const submitButton = field(form, 'payment_received_submit');
  setBusy(submitButton, true, add ? ADD_BUSY_LABEL : UPDATE_BUSY_LABEL);
  let result;
  try {
    result = add
      ? await paymentReceivedService.create(add.organizationId, add.institutionId, readPaymentValues(form))
      : await paymentReceivedService.update(form.elements.paymentReceivedId.value, readPaymentValues(form));
  } catch (error) {
    reportError(error);                                  // "already exists" (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);                        // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || (add ? ADDED_FALLBACK : UPDATED_FALLBACK));
  if (add) window.location.reload();
  else window.location.replace(transactionsPageUrl(form.elements.organizationId.value, form.elements.institutionId.value));
}

// ----- PO received -----
// Size guard of the amounts (12 digits + 2 decimals, a deviation from Laravel): extra digits are dropped while typing or pasting, the caret stays where it was.
function limitAmountInput(input) {
  input.addEventListener('input', () => {
    const caret = input.selectionStart;
    const limited = poReceivedService.limitAmountText(input.value);
    if (limited === input.value) return;
    input.value = limited;
    if (caret !== null) input.setSelectionRange(Math.min(caret, limited.length), Math.min(caret, limited.length));
  });
}

// An over-limit value (only possible if it was loaded or set by script) gets a field error under it; true when every amount is within the limit.
function validateAmountLimits(form) {
  let firstInvalid = null;
  form.querySelectorAll(AMOUNT_INPUTS).forEach((input) => {
    if (!input.value.trim() || poReceivedService.isAmountWithinLimit(input.value)) return;
    showFieldError(input, poReceivedService.AMOUNT_LIMIT_MESSAGE);
    if (!firstInvalid) firstInvalid = input;
  });
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

const installmentRows = (form) => [...form.querySelectorAll('.installment_amount')].map((input) => input.closest('.row'));
const rowField = (row, selector) => row.querySelector(selector);

function setInstalmentNumber(row, number) {
  const cell = row.firstElementChild;
  cell.prepend(document.createTextNode(String(number)));
  cell.querySelector('input[name="installment_number[]"]').value = String(number);
}

function addSavedInstalment(container, instalment) {
  const row = templateOf('savedInstalmentTemplate').cloneNode(true).firstElementChild;
  setInstalmentNumber(row, instalment.instalmentNo);
  const amount = rowField(row, '.installment_amount');
  const gst = rowField(row, '.gst');
  const gross = rowField(row, '.gross_amount');
  amount.id = `installment_amount_${instalment.instalmentNo}`;            // Blade ids
  gst.id = `gst_${instalment.instalmentNo}`;
  gross.id = `gross_amount_${instalment.instalmentNo}`;
  amount.value = instalment.amount ?? '';
  gst.value = instalment.gst ?? '';
  gross.value = instalment.grossAmount ?? '';
  rowField(row, 'input[name="dueDate[]"]').value = instalment.dueDate || '';
  row.querySelectorAll('.allow_decimal').forEach(allowOnlyDecimal);
  row.querySelectorAll(AMOUNT_INPUTS).forEach(limitAmountInput);
  container.append(row);
}

function fillModules(select, detail) {
  select.replaceChildren(...detail.moduleOptions.map((option) => {
    const element = document.createElement('option');
    element.value = option.id;
    element.textContent = option.name;
    element.selected = detail.moduleIds.includes(option.id);
    return element;
  }));
}

// Blade (toggleModuleSelectpicker): ERP has no modules (select disabled, not required, cleared); UPSELLING needs at least one.
export function toggleModuleSelect(form) {
  const module = field(form, 'module');
  const product = field(form, 'product').value;
  if (product === PRODUCT_ERP) {
    module.disabled = true;
    module.removeAttribute('required');
    [...module.options].forEach((option) => { option.selected = false; });
  } else if (product === PRODUCT_UPSELLING) {
    module.disabled = false;
    module.setAttribute('required', 'required');
  }
  enhanceSelectPickers(form);
}

// options.lockPoFor (edit page): only the saved PO For can be chosen (Blade disables the other option).
export function fillPoForm(form, detail, { lockPoFor = false } = {}) {
  field(form, 'poReceivedId').value = detail.id;
  field(form, 'id_organization').value = detail.organizationId || '';
  field(form, 'id_institute').value = detail.institutionId || '';
  field(form, 'po_signed_date').value = detail.poDate || '';
  field(form, 'po_effective_date').value = detail.poEffectiveDate || '';
  field(form, 'net_contract_value').value = detail.netContractValue ?? '';
  field(form, 'po_received_gst').value = detail.poReceivedGst ?? '';
  field(form, 'total_contract_value').value = detail.totalContractValue ?? '';
  field(form, 'no_of_instalment').value = detail.noOfInstalments ?? '';
  fillModules(field(form, 'module'), detail);
  if (lockPoFor) [...field(form, 'po_for').options].forEach((option) => { option.disabled = option.value !== detail.poFor; });
  form.querySelectorAll('input[type="file"]').forEach((input) => input.setAttribute('data-default-file', detail.poAttachment || ''));
  const container = field(form, 'payment_div');
  if (detail.instalments.length) {
    container.append(templateOf('installmentHeaderTemplate').cloneNode(true));
    detail.instalments.forEach((instalment) => addSavedInstalment(container, instalment));
  }
  form.querySelectorAll('#net_contract_value, #po_received_gst, #total_contract_value').forEach(allowOnlyDecimal);
  form.querySelectorAll('#net_contract_value, #po_received_gst').forEach(limitAmountInput);
  allowOnlyDigits(field(form, 'no_of_instalment'));
  enhanceFileInputs(form);
  enhanceSelectPickers(form);
  setSelectPickerValue(field(form, 'product'), detail.product || '');
  setSelectPickerValue(field(form, 'po_for'), detail.poFor || '');
  toggleModuleSelect(form);
  enhanceDatePickers(form, DATE_TIME_OPTIONS);
}

// Blade: the Update button works only while the installments (net amounts + GST) add up to the Total Contract Value.
function refreshSubmitState(form) {
  const rows = installmentRows(form).map((row) => ({ amount: rowField(row, '.installment_amount').value, gst: rowField(row, '.gst').value }));
  const total = field(form, 'total_contract_value').value;
  field(form, 'po_submit').disabled = !poReceivedService.instalmentsMatchTotal(total, rows);
  showSubmitHint(form, poReceivedService.instalmentMismatchHint(total, rows));
}

// Hint under Submit while the instalments do not add up (a deviation from Laravel); the view page has no hint element.
function showSubmitHint(form, message) {
  const hint = form.querySelector('#poSubmitHint');
  if (!hint) return;
  hint.textContent = message;
  hint.hidden = !message;
}

// Blade: typing "No Of Installment" builds one empty row per installment (the old rows go) and blocks Update until the amounts add up.
function rebuildInstalments(form, count) {
  const container = field(form, 'payment_div');
  const header = templateOf('installmentHeaderTemplate').cloneNode(true).firstElementChild;
  header.id = 'installmentHeader';
  header.hidden = !String(count).trim();
  container.replaceChildren(header);
  for (let number = 1; number <= Number(count); number += 1) {
    const row = templateOf('newInstalmentTemplate').cloneNode(true).firstElementChild;
    setInstalmentNumber(row, number);
    row.querySelectorAll('.allow_decimal').forEach(allowOnlyDecimal);
    row.querySelectorAll(AMOUNT_INPUTS).forEach(limitAmountInput);
    container.append(row);
  }
  refreshSubmitState(form);
  field(form, 'po_submit').disabled = true;                      // empty rows never add up, whatever the total
  enhanceDatePickers(container, NEW_DUE_DATE_OPTIONS);
}

// Blade: Total = Net + GST while typing, a row's Gross = Net + GST, and the product decides whether modules apply.
export function wirePoForm(form) {
  form.addEventListener('input', (event) => {
    const input = event.target;
    if (input.matches('#net_contract_value, #po_received_gst')) {
      field(form, 'total_contract_value').value = poReceivedService.calculateTotalContractValue(field(form, 'net_contract_value').value, field(form, 'po_received_gst').value);
      refreshSubmitState(form);
    } else if (input.matches('.noOfInstalment')) {
      rebuildInstalments(form, input.value);
    } else if (input.matches('.installment_amount, .gst')) {
      const row = input.closest('.row');
      rowField(row, '.gross_amount').value = poReceivedService.calculateGrossAmount(rowField(row, '.installment_amount').value, rowField(row, '.gst').value);
      refreshSubmitState(form);
    }
  });
  field(form, 'product').addEventListener('change', () => toggleModuleSelect(form));
}

export function readPoValues(form) {
  return {
    poDate: field(form, 'po_signed_date').value,
    poEffectiveDate: field(form, 'po_effective_date').value,
    product: field(form, 'product').value,
    moduleIds: [...field(form, 'module').selectedOptions].map((option) => option.value),
    poFor: field(form, 'po_for').value,
    netContractValue: field(form, 'net_contract_value').value,
    poReceivedGst: field(form, 'po_received_gst').value,
    totalContractValue: field(form, 'total_contract_value').value,
    noOfInstalments: field(form, 'no_of_instalment').value,
    instalments: installmentRows(form).map((row) => ({
      instalmentNo: rowField(row, 'input[name="installment_number[]"]').value,
      amount: rowField(row, '.installment_amount').value,
      gst: rowField(row, '.gst').value,
      grossAmount: rowField(row, '.gross_amount').value,
      dueDate: rowField(row, 'input[name="dueDate[]"]').value,
    })),
  };
}

// Blade: #poReceivedForm submit -> success popup, then back to the Transactions page (add mode: the page is reloaded, ledger included).
// The file is the enabled MOU/PO Copy input (the view page also has a disabled copy).
export async function submitPoForm(form, add = null) {
  if (!validateRequired(form) || !validateAmountLimits(form)) return;
  const submitButton = field(form, 'po_submit');
  const file = form.querySelector('input[type="file"]:not([disabled])').files[0] || null;
  setBusy(submitButton, true, add ? ADD_BUSY_LABEL : UPDATE_BUSY_LABEL);
  let result;
  try {
    result = add
      ? await poReceivedService.create(add.organizationId, add.institutionId, readPoValues(form), file)
      : await poReceivedService.update(field(form, 'poReceivedId').value, readPoValues(form), file);
  } catch (error) {
    reportError(error);                                  // "already exists" (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);                        // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || (add ? ADDED_FALLBACK : UPDATED_FALLBACK));
  if (add) window.location.reload();
  else window.location.replace(transactionsPageUrl(field(form, 'id_organization').value, field(form, 'id_institute').value));
}

// ----- Add forms (Transactions page) -----
// The forms are in the page's markup as in the Blade; their selects keep the Blade's default options (SERVICE, COLLECTION, NEW).
export function prepareNewPaymentForm(form) {
  clearInvalidOnInput(form);
  showSelectTitles(form);
  enhanceSelectPickers(form);
  enhanceDatePickers(form, DATE_TIME_OPTIONS);
  wirePaymentForm(form);
}

// options = [{ id, name }]: the Module dropdown (Blade: ModuleService getAllParents('institution'), shown by display name).
export function prepareNewPoForm(form, moduleOptions) {
  clearInvalidOnInput(form);
  showSelectTitles(form);
  field(form, 'module').replaceChildren(...moduleOptions.map((option) => {
    const element = document.createElement('option');
    element.value = option.id;
    element.textContent = option.name;
    return element;
  }));
  form.querySelectorAll('#net_contract_value, #po_received_gst, #total_contract_value').forEach(allowOnlyDecimal);
  form.querySelectorAll('#net_contract_value, #po_received_gst').forEach(limitAmountInput);
  allowOnlyDigits(field(form, 'no_of_instalment'));
  enhanceFileInputs(form);
  enhanceSelectPickers(form);
  enhanceDatePickers(form, DATE_TIME_OPTIONS);
  wirePoForm(form);
}
