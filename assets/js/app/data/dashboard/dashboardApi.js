import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/dashboard/etpl (read only; each call is scoped by the server to the user's hierarchy)
// - institution-summary -> InstitutionSummary { active, inactive: StatusTotals { institutionCount, poReceivedAmount, paymentReceivedAmount, pendingAmount } }
// - po-received-summary -> PoReceivedSummary { thisMonth, lastMonth, financialYear, total: PeriodTotals { fromDate, toDate, institutionCount, poReceivedAmount } }
// - payment-collection-summary ?month=yyyy-MM (default this month; a bad month is 400) -> PaymentCollectionSummary { month, collection, renewal, consolidated: PaymentTotals { institutionCount, amount } }
// - associate-transaction-overview / associate-renewal-overview ?month=yyyy-MM (no month: all time; a bad month is 400) -> [AssociateOverviewRow { businessAssociateId, businessAssociateName, institutionCount, totalDue, totalCollection, balance }]
// - associate-transactions / associate-renewals ?businessAssociateId=&month= (both optional) -> [AssociateInstitutionRow { poId (renewals only), organizationId, institutionId, institutionName, totalDue, totalCollection, balance }]
export const dashboardApi = {
  institutionSummary: () => api.get(ENDPOINTS.DASHBOARD.INSTITUTION_SUMMARY),
  poReceivedSummary: () => api.get(ENDPOINTS.DASHBOARD.PO_RECEIVED_SUMMARY),
  paymentCollectionSummary: (month) => api.get(ENDPOINTS.DASHBOARD.PAYMENT_COLLECTION_SUMMARY, { params: { month } }),
  associateTransactionOverview: (month) => api.get(ENDPOINTS.DASHBOARD.ASSOCIATE_TRANSACTION_OVERVIEW, { params: { month } }),
  associateTransactions: (businessAssociateId, month) => api.get(ENDPOINTS.DASHBOARD.ASSOCIATE_TRANSACTIONS, { params: { businessAssociateId, month } }),
  associateRenewalOverview: (month) => api.get(ENDPOINTS.DASHBOARD.ASSOCIATE_RENEWAL_OVERVIEW, { params: { month } }),
  associateRenewals: (businessAssociateId, month) => api.get(ENDPOINTS.DASHBOARD.ASSOCIATE_RENEWALS, { params: { businessAssociateId, month } }),
};
