import { ApiError } from '../../core/errors.js';
import { instituteApi } from '../../data/organization/instituteApi.js';
import { organizationApi } from '../../data/organization/organizationApi.js';
import { paymentReceivedApi } from '../../data/transactions/paymentReceivedApi.js';
import { toApiDateTime, toApiDateTimeWithoutSeconds, toFormDateTime } from './transactionDates.js';

// View / edit a payment received (Blade: Transactions/viewTransaction + editTransaction, type paymentReceived). Swagger: PaymentReceivedRequest.
//   values = { paidDate, amount, tds, bankNarration, remarks, receivedBy, paymentReceivedFor } (the form's texts; the date is typed as DD/MM/YYYY h:mm A)

const RECEIVED_BY = Object.freeze(['SERVICE', 'SALES']);                       // Swagger: PaymentReceivedRequest.receivedBy
const PAYMENT_RECEIVED_FOR = Object.freeze(['COLLECTION', 'RENEWAL']);         // Swagger: PaymentReceivedRequest.paymentReceivedFor
const MISSING_NAME = '-';                                                      // Laravel: getOrgInstitutionTransactions shows '-' for a missing name
const DECIMAL_PATTERN = /^\d+(\.\d+)?$/;

const CENTS = 100;
const MIN_AMOUNT = 0.01;                                                       // Swagger: amount minimum 0.01
const MAX_TEXT_LENGTH = 255;                                                   // Swagger: bankNarration / remarks maxLength 255

const text = (value) => String(value ?? '').trim();

// Blade (edit page): Final Amount = Amount + TDS (the server works it out again when saving).
export const calculateFinalAmount = (amount, tds) => Math.round(((parseFloat(amount) || 0) + (parseFloat(tds) || 0)) * CENTS) / CENTS;

// Blade rules (required stars, .allow_decimal) + Swagger PaymentReceivedRequest.
function validate(values) {
  if (!text(values.paidDate)) return 'Date is required.';
  if (!toApiDateTime(values.paidDate)) return 'Date is not a valid date and time (DD/MM/YYYY h:mm A).';
  if (!text(values.receivedBy)) return 'Received By is required.';
  if (!RECEIVED_BY.includes(values.receivedBy)) return 'Please choose a valid Received By.';
  if (!text(values.paymentReceivedFor)) return 'Payment Received For is required.';
  if (!PAYMENT_RECEIVED_FOR.includes(values.paymentReceivedFor)) return 'Please choose a valid Payment Received For.';
  if (!DECIMAL_PATTERN.test(text(values.amount))) return 'Amount must be a number.';
  if (Number(text(values.amount)) < MIN_AMOUNT) return `Amount must be at least ${MIN_AMOUNT}.`;
  if (text(values.tds) && !DECIMAL_PATTERN.test(text(values.tds))) return 'TDS must be a number.';
  if (!text(values.bankNarration)) return 'Bank Narration is required.';
  if (text(values.bankNarration).length > MAX_TEXT_LENGTH) return `Bank Narration must be at most ${MAX_TEXT_LENGTH} characters.`;
  if (!text(values.remarks)) return 'Remarks is required.';
  if (text(values.remarks).length > MAX_TEXT_LENGTH) return `Remarks must be at most ${MAX_TEXT_LENGTH} characters.`;
  return null;
}

// Swagger: tds is optional (none is 0); the server works out the final amount (amount + TDS).
function toPayload(values) {
  return {
    paidDate: toApiDateTime(values.paidDate),
    amount: Number(text(values.amount)),
    tds: Number(text(values.tds)) || 0,
    bankNarration: text(values.bankNarration),
    remarks: text(values.remarks),
    receivedBy: values.receivedBy,
    paymentReceivedFor: values.paymentReceivedFor,
  };
}

const nameOf = (request) => request.then((detail) => text(detail && detail.name) || MISSING_NAME, () => MISSING_NAME);

// PaymentReceivedDetail has only the ids: the header names come from the organization and the institute (a missing one shows '-', like Laravel).
async function get(id) {
  const detail = await paymentReceivedApi.get(id);
  const [organizationName, institutionName] = await Promise.all([
    nameOf(organizationApi.get(detail.organizationId)),
    nameOf(instituteApi.get(detail.institutionId)),
  ]);
  return { ...detail, paidDate: toFormDateTime(detail.paidDate), organizationName, institutionName };
}

// Swagger PaymentReceivedCreateRequest: the same fields as the update plus the ids; the date loses its seconds.
function toCreatePayload(values, organizationId, institutionId) {
  return { ...toPayload(values), paidDate: toApiDateTimeWithoutSeconds(values.paidDate), organizationId, institutionId };
}

export const paymentReceivedService = {
  calculateFinalAmount,
  get,                                                                      // PaymentReceivedDetail + organizationName / institutionName, paidDate as the form text
  create(organizationId, institutionId, values) {                           // { data: { id, receiptNo }, message }; 400 field errors / ORGANIZATION_NOT_FOUND / INSTITUTION_NOT_FOUND
    const message = validate(values);
    if (message) throw new ApiError({ message, code: 'VALIDATION' });
    return paymentReceivedApi.create(toCreatePayload(values, organizationId, institutionId));
  },
  update(id, values) {                                                      // { data, message }; 409 DUPLICATE (same paid date and amount), 404 NOT_FOUND
    const message = validate(values);
    if (message) throw new ApiError({ message, code: 'VALIDATION' });
    return paymentReceivedApi.update(id, toPayload(values));
  },
};
