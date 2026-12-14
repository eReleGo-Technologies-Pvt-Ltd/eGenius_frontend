import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/dashboard/etpl (read only; each call is scoped by the server to the user's hierarchy)
// - institution-summary -> InstitutionSummary { active, inactive: StatusTotals { institutionCount, poReceivedAmount, paymentReceivedAmount, pendingAmount } }
// - po-received-summary -> PoReceivedSummary { thisMonth, lastMonth, financialYear, total: PeriodTotals { fromDate, toDate, institutionCount, poReceivedAmount } }
// - payment-collection-summary ?month=yyyy-MM (default this month; a bad month is 400) -> PaymentCollectionSummary { month, collection, renewal, consolidated: PaymentTotals { institutionCount, amount } }
export const dashboardApi = {
  institutionSummary: () => api.get(ENDPOINTS.DASHBOARD.INSTITUTION_SUMMARY),
  poReceivedSummary: () => api.get(ENDPOINTS.DASHBOARD.PO_RECEIVED_SUMMARY),
  paymentCollectionSummary: (month) => api.get(ENDPOINTS.DASHBOARD.PAYMENT_COLLECTION_SUMMARY, { params: { month } }),
};
