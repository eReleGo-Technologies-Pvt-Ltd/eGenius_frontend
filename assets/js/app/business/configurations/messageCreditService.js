import { createCrudService } from '../createCrudService.js';
import { toApiDate } from '../../core/dateUtils.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';
import { messageCreditApi } from '../../data/configurations/messageCreditApi.js';

const MAX_CREDITS = 10000000;           // Swagger: numberOfCredits 1 .. 10000000
const MIN_AMOUNT = 0.01;                // Swagger: amount
const MAX_LENGTH = 255;                 // Swagger: transactionId, narration
const PAID = 'PAID';
const CREDIT_TYPES = [PAID, 'AS_PER_PO'];

// values: { institutionId, numberOfCredits, creditType, receivedOn (DD/MM/YYYY), amount, transactionId, narration } (all texts)
function validate(values) {
  if (!values.institutionId) return 'Institute is required.';
  if (!values.numberOfCredits) return 'Number Of Credits is required.';
  const credits = Number(values.numberOfCredits);
  if (!Number.isInteger(credits) || credits < 1 || credits > MAX_CREDITS) return `Number Of Credits must be a whole number from 1 to ${MAX_CREDITS}.`;
  if (!CREDIT_TYPES.includes(values.creditType)) return 'Credit Type is required.';
  if (values.creditType !== PAID) return null;
  // PAID: the Blade makes the four payment fields required
  if (!values.receivedOn) return 'Amount Received On is required.';
  if (!toApiDate(values.receivedOn)) return 'Amount Received On must be a valid date (DD/MM/YYYY).';
  if (!values.amount) return 'Received Amount is required.';
  if (!(Number(values.amount) >= MIN_AMOUNT)) return `Received Amount must be a number of at least ${MIN_AMOUNT}.`;
  if (!values.transactionId) return 'Transaction ID is required.';
  if (values.transactionId.length > MAX_LENGTH) return `Transaction ID can have at most ${MAX_LENGTH} characters.`;
  if (!values.narration) return 'Narration is required.';
  if (values.narration.length > MAX_LENGTH) return `Narration can have at most ${MAX_LENGTH} characters.`;
  return null;
}

const normalize = (values) => Object.fromEntries(Object.entries(values).map(([name, value]) => [name, String(value || '').trim()]));

// Swagger: AddCreditsRequest { institutionId, numberOfCredits, creditType, and for PAID only: receivedOn (yyyy-MM-dd), amount, transactionId, narration }
function toPayload(values) {
  const payload = { institutionId: values.institutionId, numberOfCredits: Number(values.numberOfCredits), creditType: values.creditType };
  if (values.creditType !== PAID) return payload;
  return { ...payload, receivedOn: toApiDate(values.receivedOn), amount: Number(values.amount), transactionId: values.transactionId, narration: values.narration };
}

const crud = createCrudService(messageCreditApi, { validate, toPayload });

export const messageCreditService = {
  list: (params) => crud.list(params),
  credits: (institutionId, params) => messageCreditApi.credits(institutionId, params),
  add: (values) => crud.create(normalize(values)),
  loadInstitutes: async () => (await institutionOptionApi.institutes()).map(({ id, name }) => ({ value: id, label: name })),
};
