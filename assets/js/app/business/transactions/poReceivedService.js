import { ApiError } from '../../core/errors.js';
import { poReceivedApi } from '../../data/transactions/poReceivedApi.js';
import { toApiDateTime, toFormDateTime } from './transactionDates.js';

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
const MAX_FILE_BYTES = 10 * 1024 * 1024;                  // Swagger: 'poAttachment' 10 MB
const FILE_EXTENSIONS = Object.freeze(['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx']);   // Swagger: allowed 'poAttachment' types

const text = (value) => String(value ?? '').trim();
const roundMoney = (amount) => Math.round(amount * CENTS) / CENTS;
const numberOf = (value) => parseFloat(value) || 0;      // Blade: parseFloat(...) || 0

// Blade: total contract value = net contract value + GST.
export const calculateTotalContractValue = (netContractValue, gst) => roundMoney(numberOf(netContractValue) + numberOf(gst));
// Blade: an instalment's gross amount = net amount + GST.
export const calculateGrossAmount = (amount, gst) => roundMoney(numberOf(amount) + numberOf(gst));
// Blade: the Update button works only while the instalments (net amounts + GST) add up to the total contract value.
export function instalmentsMatchTotal(totalContractValue, instalments) {
  const sum = instalments.reduce((total, row) => total + numberOf(row.amount) + numberOf(row.gst), 0);
  return roundMoney(numberOf(totalContractValue)) === roundMoney(sum);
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
    if (!DECIMAL_PATTERN.test(text(row.gst))) return `${label}: GST must be a number.`;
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
  if (!DECIMAL_PATTERN.test(text(values.poReceivedGst))) return 'GST must be a number.';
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

export const poReceivedService = {
  get,                                                                      // PoReceivedDetail with the dates as form text, moduleIds, merged moduleOptions, sorted instalments
  update(id, values, file) {                                                // { data, message }; 409 DUPLICATE (same PO date, effective date and net value), 404 NOT_FOUND
    const message = validate(values, file);
    if (message) throw new ApiError({ message, code: 'VALIDATION' });
    return poReceivedApi.update(id, toPayload(values), { poAttachment: file || null });
  },
  calculateTotalContractValue,
  calculateGrossAmount,
  instalmentsMatchTotal,
};
