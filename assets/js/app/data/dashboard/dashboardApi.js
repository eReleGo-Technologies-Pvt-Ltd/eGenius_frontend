import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/dashboard/etpl (read only; each call is scoped by the server to the user's hierarchy)
// - institution-summary -> InstitutionSummary { active, inactive: StatusTotals { institutionCount, poReceivedAmount, paymentReceivedAmount, pendingAmount } }
// - po-received-summary -> PoReceivedSummary { thisMonth, lastMonth, financialYear, total: PeriodTotals { fromDate, toDate, institutionCount, poReceivedAmount } }
// - payment-received-summary -> PaymentReceivedSummary { thisMonth, lastMonth, financialYear, total: PaymentPeriodTotals { fromDate, toDate, institutionCount, paymentReceivedAmount } }
// - overdue-summary -> OverdueSummary { last30Days, days31To90, days91To180, beyond180Days: OverdueTotals { institutionCount, overdueAmount } }
// - payment-collection-summary ?month=yyyy-MM (default this month; a bad month is 400) | ?allTime=true (every month) -> PaymentCollectionSummary { month, collection, renewal, consolidated: PaymentTotals { institutionCount, amount } }
// - associate-transaction-overview / associate-renewal-overview ?month=yyyy-MM (no month: all time; a bad month is 400) -> [AssociateOverviewRow { businessAssociateId, businessAssociateName, institutionCount, totalDue, totalCollection, balance }]
// - associate-transactions / associate-renewals ?businessAssociateId=&month= (both optional) -> [AssociateInstitutionRow { poId (renewals only), organizationId, institutionId, institutionName, totalDue, totalCollection, balance }]
// The lists behind the cards (all need the "transactions" view permission: the server answers 403 without it) -> { grandTotal, rows }:
// - po-amounts ?period=THIS_MONTH|LAST_MONTH|FINANCIAL_YEAR|OVERALL&status=ACTIVE|INACTIVE|UNKNOWN -> rows PoAmountRow { id (the PO id), organizationId, organization, institutionId, institution, poDate, amount, attachmentUrl }
// - received-amounts ?period=&status= -> rows ReceivedAmountRow { id, organizationId, organization, institutionId, institution, paidDate, amount, paymentFor: COLLECTION|RENEWAL }
// - pending-amounts ?status= -> rows PendingAmountRow { organizationId, organization, institutionId, institution, poAmount, receivedAmount, pendingAmount }
// - overdue-amounts ?range=LAST_30_DAYS|DAYS_31_TO_90|DAYS_91_TO_180|BEYOND_180_DAYS -> rows OverdueAmountRow { organizationId, organization, institutionId, institution, dueDate, ageingDays, dueAmount }
// - collection-amounts ?kind=COLLECTION|RENEWAL&month=yyyy-MM | allTime=true -> rows ReceivedAmountRow
// - consolidated-amounts ?month=yyyy-MM | allTime=true -> rows ConsolidatedAmountRow { organizationId, organization, institutionId, institution, collectionAmount, renewalAmount, consolidatedAmount }
// A query value that is undefined is not sent.
export const dashboardApi = {
  institutionSummary: () => api.get(ENDPOINTS.DASHBOARD.INSTITUTION_SUMMARY),
  poReceivedSummary: () => api.get(ENDPOINTS.DASHBOARD.PO_RECEIVED_SUMMARY),
  paymentReceivedSummary: () => api.get(ENDPOINTS.DASHBOARD.PAYMENT_RECEIVED_SUMMARY),
  overdueSummary: () => api.get(ENDPOINTS.DASHBOARD.OVERDUE_SUMMARY),
  // month: 'yyyy-MM'; a null / empty month asks for every month (allTime=true, the Overall Summary button).
  paymentCollectionSummary: (month) => api.get(ENDPOINTS.DASHBOARD.PAYMENT_COLLECTION_SUMMARY, { params: month === null ? { allTime: true } : { month } }),
  associateTransactionOverview: (month) => api.get(ENDPOINTS.DASHBOARD.ASSOCIATE_TRANSACTION_OVERVIEW, { params: { month } }),
  associateTransactions: (businessAssociateId, month) => api.get(ENDPOINTS.DASHBOARD.ASSOCIATE_TRANSACTIONS, { params: { businessAssociateId, month } }),
  associateRenewalOverview: (month) => api.get(ENDPOINTS.DASHBOARD.ASSOCIATE_RENEWAL_OVERVIEW, { params: { month } }),
  associateRenewals: (businessAssociateId, month) => api.get(ENDPOINTS.DASHBOARD.ASSOCIATE_RENEWALS, { params: { businessAssociateId, month } }),
  poAmounts: (params) => api.get(ENDPOINTS.DASHBOARD.PO_AMOUNTS, { params }),
  receivedAmounts: (params) => api.get(ENDPOINTS.DASHBOARD.RECEIVED_AMOUNTS, { params }),
  pendingAmounts: (params) => api.get(ENDPOINTS.DASHBOARD.PENDING_AMOUNTS, { params }),
  overdueAmounts: (params) => api.get(ENDPOINTS.DASHBOARD.OVERDUE_AMOUNTS, { params }),
  collectionAmounts: (params) => api.get(ENDPOINTS.DASHBOARD.COLLECTION_AMOUNTS, { params }),
  consolidatedAmounts: (params) => api.get(ENDPOINTS.DASHBOARD.CONSOLIDATED_AMOUNTS, { params }),
};
