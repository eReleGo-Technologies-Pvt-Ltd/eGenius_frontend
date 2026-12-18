import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger (GET, Bearer): /reports/etpl/institution-renewal-fees?dateFrom=yyyy-MM-dd&dateTo=yyyy-MM-dd&type=
//   dateFrom, dateTo required; type optional ("renewal", "collection"; anything else or empty = either, Laravel's "All"), so it is sent only when it has a value.
//   -> [InstitutionRenewalFeeRow { institutionId, organization, institution, institutionStatus, renewalDueDate (date), renewalDueAmount, totalCollected, totalTds, totalFinalAmount }]
//   400 BAD_DATE_RANGE. Already ordered by organization then institute and filtered by type on the server.
export const renewalReportApi = {
  institutionRenewalFees: ({ dateFrom, dateTo, type }) => api.get(ENDPOINTS.REPORT.INSTITUTION_RENEWAL_FEES, { params: { dateFrom, dateTo, ...(type ? { type } : {}) } }),
};
