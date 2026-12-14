import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: GET /v1/public/etpl/institution-ledger?organizationId=&institutionId= -> InstitutionLedger { balance, entries: LedgerEntry[] }
// "No authentication": sent without the bearer token (a token there gets a 401 and the session-expired dialog).
export const ledgerApi = {
  institutionLedger: (organizationId, institutionId) => api.get(ENDPOINTS.TRANSACTION.LEDGER, { params: { organizationId, institutionId }, skipAuth: true }),
};
