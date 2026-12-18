import { formatRupees } from '../../core/amountUtils.js';
import { ApiError } from '../../core/errors.js';
import { poReceivedApi } from '../../data/transactions/poReceivedApi.js';
import { toApiDateTime, toApiDateTimeWithoutSeconds, toFormDateTime } from './transactionDates.js';

// View / edit a PO received (Blade: Transactions/viewTransaction + editTransaction, type poReceived). Swagger: PoReceivedUpdateRequest.
//   values = { poDate, poEffectiveDate, product, moduleIds, poFor, netContractValue, poReceivedGst, totalContractValue, noOfInstalments,
//              instalments: [{ instalmentNo, amount, gst, grossAmount, dueDate }] } (the form's texts; dates are typed as DD/MM/YYYY h:mm A)
//   file = the chosen MOU / PO copy (File) or null: no file keeps the saved one.

const PRODUCTS = Object.freeze(['ERP', 'UPSELLING']);
const PO_FOR = Object.freeze(['NEW', 'RENEWAL']);
const PRODUCT_WITH_MODULES = 'UPSELLING';                 // Blade: the Module select is disabled (and not sent) for ERP
const DECIMAL_PATTERN = /^\d+(\.\d+)?$/;
const WHOLE_NUMBER_PATTERN = /^\d+$/;
const MIN_INSTALMENTS = 1;                                // Swagger: noOfInstalments min 1
const CENTS = 100;
// Amount size guard (a deviation from Laravel, which has none): at most 12 digits before the decimal point and 2 after.
export const MAX_AMOUNT_INTEGER_DIGITS = 12;
export const MAX_AMOUNT_DECIMAL_DIGITS = 2;
export const AMOUNT_LIMIT_MESSAGE = `Enter at most ${MAX_AMOUNT_INTEGER_DIGITS} digits before the decimal point and ${MAX_AMOUNT_DECIMAL_DIGITS} after.`;
const AMOUNT_LIMIT_PATTERN = new RegExp(`^\\d{0,${MAX_AMOUNT_INTEGER_DIGITS}}(\\.\\d{0,${MAX_AMOUNT_DECIMAL_DIGITS}})?$`);
const DECIMAL_POINT = '.';
const MAX_PLAIN_NUMBER = 1e21;                       // from here toFixed() would write an exponent
const MAX_FILE_BYTES = 10 * 1024 * 1024;                  // Swagger: 'poAttachment' 10 MB
const FILE_EXTENSIONS = Object.freeze(['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx']);   // Swagger: allowed 'poAttachment' types

const text = (value) => String(value ?? '').trim();
const roundMoney = (amount) => Math.round(amount * CENTS) / CENTS;
const numberOf = (value) => parseFloat(value) || 0;      // Blade: parseFloat(...) || 0

// Plain decimal text of an amount: rounded to 2 decimals, never an exponent, no float noise, no trailing zeros (Laravel shows 141600 for 120000 + 21600).
export function formatAmount(amount) {
  const rounded = roundMoney(amount);
  if (!Number.isFinite(rounded) || Math.abs(rounded) >= MAX_PLAIN_NUMBER) return '';
  const text = rounded.toFixed(MAX_AMOUNT_DECIMAL_DIGITS);
  return text.replace(/\.?0+$/, '');
}

// Typed / pasted amount text cut to the limit: only digits and one dot, at most 12 digits before the dot and 2 after.
export function limitAmountText(value) {
  const cleaned = String(value ?? '').replace(/[^0-9.]/g, '');
  const dot = cleaned.indexOf(DECIMAL_POINT);
  if (dot === -1) return cleaned.slice(0, MAX_AMOUNT_INTEGER_DIGITS);
  const whole = cleaned.slice(0, dot).slice(0, MAX_AMOUNT_INTEGER_DIGITS);
  const fraction = cleaned.slice(dot + 1).replace(/\./g, '').slice(0, MAX_AMOUNT_DECIMAL_DIGITS);
  return `${whole}${DECIMAL_POINT}${fraction}`;
}

export const isAmountWithinLimit = (value) => AMOUNT_LIMIT_PATTERN.test(String(value ?? '').trim());

// Blade: total contract value = net contract value + GST.
export const calculateTotalContractValue = (netContractValue, gst) => formatAmount(numberOf(netContractValue) + numberOf(gst));
// Blade: an instalment's gross amount = net amount + GST.
export const calculateGrossAmount = (amount, gst) => formatAmount(numberOf(amount) + numberOf(gst));
const HINT_LOCALE = 'en-IN';
const HINT_FRACTION_DIGITS = 2;

// Why the Submit button is grey (a deviation from Laravel): '' when there is nothing to explain (no instalment rows, no total, or the amounts add up).
export function instalmentMismatchHint(totalContractValue, instalments) {
  if (!instalments.length || !text(totalContractValue) || instalmentsMatchTotal(totalContractValue, instalments)) return '';
  const sum = instalments.reduce((total, row) => total + numberOf(row.amount) + numberOf(row.gst), 0);
  const rupees = (amount) => formatRupees(amount, { locale: HINT_LOCALE, fractionDigits: HINT_FRACTION_DIGITS });
  return `Instalment gross amounts (${rupees(sum)}) must add up to the Total Contract Value (${rupees(numberOf(totalContractValue))}).`;
}

// Blade: the Update button works only while the instalments (net amounts + GST) add up to the total contract value.
export function instalmentsMatchTotal(totalContractValue, instalments) {
  const sum = instalments.reduce((total, row) => total + numberOf(row.amount) + numberOf(row.gst), 0);
  return Math.round(roundMoney(numberOf(totalContractValue)) * CENTS) === Math.round(roundMoney(sum) * CENTS);
}

function validateFile(file) {
  if (!file) return null;
  const extension = String(file.name || '').split('.').pop().toLowerCase();
  if (!FILE_EXTENSIONS.includes(extension)) return `MOU/PO Copy must be one of: ${FILE_EXTENSIONS.join(', ')}.`;
  if (file.size > MAX_FILE_BYTES) return 'MOU/PO Copy must be 10 MB or smaller.';
  return null;
}

function validateInstalments(values) {
  const rows = values.instalments || [];
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const label = `Installment ${index + 1}`;
    if (!DECIMAL_PATTERN.test(text(row.amount))) return `${label}: Net Amount must be a number.`;
    if (!isAmountWithinLimit(row.amount)) return `${label}: Net Amount. ${AMOUNT_LIMIT_MESSAGE}`;
    if (!DECIMAL_PATTERN.test(text(row.gst))) return `${label}: GST must be a number.`;
    if (!isAmountWithinLimit(row.gst)) return `${label}: GST. ${AMOUNT_LIMIT_MESSAGE}`;
    if (!DECIMAL_PATTERN.test(text(row.grossAmount))) return `${label}: Gross Amount must be a number.`;
    if (!text(row.dueDate)) return `${label}: Due Date is required.`;
    if (!toApiDateTime(row.dueDate)) return `${label}: Due Date is not a valid date and time (DD/MM/YYYY h:mm A).`;
  }
  if (rows.length && !instalmentsMatchTotal(values.totalContractValue, rows)) return 'The installment amounts and GST must add up to the Total Contract Value.';
  return null;
}

// Blade rules (required stars, .allow_decimal, digits only, Module required for UPSELLING) + Swagger PoReceivedUpdateRequest.
function validate(values, file) {
  if (!text(values.poDate)) return 'PO Date is required.';
  if (!toApiDateTime(values.poDate)) return 'PO Date is not a valid date and time (DD/MM/YYYY h:mm A).';
  if (!text(values.poEffectiveDate)) return 'PO Effective Date is required.';
  if (!toApiDateTime(values.poEffectiveDate)) return 'PO Effective Date is not a valid date and time (DD/MM/YYYY h:mm A).';
  if (!text(values.product)) return 'Product is required.';
  if (!PRODUCTS.includes(values.product)) return 'Please choose a valid Product.';
  if (values.product === PRODUCT_WITH_MODULES && !(values.moduleIds || []).length) return 'Module is required.';
  if (!text(values.poFor)) return 'PO For is required.';
  if (!PO_FOR.includes(values.poFor)) return 'Please choose a valid PO For.';
  if (!DECIMAL_PATTERN.test(text(values.netContractValue))) return 'Net Contract Value must be a number.';
  if (!isAmountWithinLimit(values.netContractValue)) return `Net Contract Value. ${AMOUNT_LIMIT_MESSAGE}`;
  if (!DECIMAL_PATTERN.test(text(values.poReceivedGst))) return 'GST must be a number.';
  if (!isAmountWithinLimit(values.poReceivedGst)) return `GST. ${AMOUNT_LIMIT_MESSAGE}`;
  if (!DECIMAL_PATTERN.test(text(values.totalContractValue))) return 'Total Contract Value must be a number.';
  const instalmentCount = text(values.noOfInstalments);
  if (!WHOLE_NUMBER_PATTERN.test(instalmentCount) || Number(instalmentCount) < MIN_INSTALMENTS) return 'No Of Installment must be a whole number of 1 or more.';
  return validateFile(file) || validateInstalments(values);
}

// Swagger: moduleIds missing keeps the PO's modules (the Blade does not send the disabled Module select for ERP); instalments sent replace all of them.
function toPayload(values) {
  const moduleIds = values.product === PRODUCT_WITH_MODULES ? values.moduleIds : [];
  return {
    poDate: toApiDateTime(values.poDate),
    poEffectiveDate: toApiDateTime(values.poEffectiveDate),
    netContractValue: Number(text(values.netContractValue)),
    poReceivedGst: Number(text(values.poReceivedGst)),
    totalContractValue: Number(text(values.totalContractValue)),
    noOfInstalments: Number(text(values.noOfInstalments)),
    product: values.product,
    poFor: values.poFor,
    ...(moduleIds.length ? { moduleIds } : {}),
    ...((values.instalments || []).length ? {
      instalments: values.instalments.map((row) => ({
        instalmentNo: Number(row.instalmentNo),
        amount: Number(text(row.amount)),
        gst: Number(text(row.gst)),
        grossAmount: Number(text(row.grossAmount)),
        dueDate: toApiDateTime(row.dueDate),
      })),
    } : {}),
  };
}

// Laravel lists every institution module; Java sends moduleOptions. A module the PO already has but the options lack is kept as an option, so saving never drops it silently.
function mergeModuleOptions(detail) {
  const options = [...(detail.moduleOptions || [])];
  (detail.modules || []).forEach((module) => { if (!options.some((option) => option.id === module.id)) options.push(module); });
  return options;
}

async function get(id) {
  const detail = await poReceivedApi.get(id);
  return {
    ...detail,
    poDate: toFormDateTime(detail.poDate),
    poEffectiveDate: toFormDateTime(detail.poEffectiveDate),
    moduleIds: (detail.modules || []).map((module) => module.id),
    moduleOptions: mergeModuleOptions(detail),
    instalments: [...(detail.instalments || [])].sort((first, second) => first.instalmentNo - second.instalmentNo)
      .map((row) => ({ ...row, dueDate: toFormDateTime(row.dueDate) })),
  };
}

// Swagger PoReceivedCreateRequest: the same fields as the update plus the ids; dates lose their seconds; moduleIds only for UPSELLING.
// renewalOfPoId is not sent: only the Renew button sets it (not built, no PO list API).
function toCreatePayload(values, organizationId, institutionId) {
  const payload = { ...toPayload(values), organizationId, institutionId, poDate: toApiDateTimeWithoutSeconds(values.poDate), poEffectiveDate: toApiDateTimeWithoutSeconds(values.poEffectiveDate) };
  if (payload.instalments) payload.instalments = payload.instalments.map((row, index) => ({ ...row, dueDate: toApiDateTimeWithoutSeconds(values.instalments[index].dueDate) }));
  return payload;
}

// Module dropdown of the add form: { id, name } of the top-level institution modules.
async function moduleOptions() {
  return ((await poReceivedApi.moduleOptions()) || []).map((module) => ({ id: module.id, name: String(module.name ?? '') }));
}

export const poReceivedService = {
  moduleOptions,
  get,                                                                      // PoReceivedDetail with the dates as form text, moduleIds, merged moduleOptions, sorted instalments
  create(organizationId, institutionId, values, file) {                    // { data: { id }, message }; 409 DUPLICATE (same PO date), 400 field errors
    const message = validate(values, file);
    if (message) throw new ApiError({ message, code: 'VALIDATION' });
    return poReceivedApi.create(toCreatePayload(values, organizationId, institutionId), { poAttachment: file || null });
  },
  update(id, values, file) {                                                // { data, message }; 409 DUPLICATE (same PO date, effective date and net value), 404 NOT_FOUND
    const message = validate(values, file);
    if (message) throw new ApiError({ message, code: 'VALIDATION' });
    return poReceivedApi.update(id, toPayload(values), { poAttachment: file || null });
  },
  remove: (id) => poReceivedApi.remove(id),                                 // { data, message }; 404 NOT_FOUND
  calculateTotalContractValue,
  calculateGrossAmount,
  instalmentsMatchTotal,
  instalmentMismatchHint,
  limitAmountText,
  isAmountWithinLimit,
  AMOUNT_LIMIT_MESSAGE,
};
