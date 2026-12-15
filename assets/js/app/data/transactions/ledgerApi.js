import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: GET /v1/transactions/etpl/ledger?organizationId=&institutionId= -> InstitutionLedger { balance, entries: LedgerEntry[] }
// Logged in (Laravel: GET /etpl/transactions): the superadmin gets everything, the others their hierarchy's POs and their own payments.
export const ledgerApi = {
  institutionLedger: (organizationId, institutionId) => api.get(ENDPOINTS.TRANSACTION.LEDGER_OF_INSTITUTION, { params: { organizationId, institutionId } }),
};
