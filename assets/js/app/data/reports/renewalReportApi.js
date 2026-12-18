import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger (GET, Bearer; both take organizationIds, fromDate, toDate, all required, dates yyyy-MM-dd):
//   /reports/etpl/renewals -> RenewalReport { generatedAt, rows: [RenewalRow] }
//     RenewalRow { organizationId, organization, institutionId, institution, invoiceId, renewalDate (date), status (Upcoming|Pending|Renewed), poc }
//   /reports/etpl/payment-collections -> PaymentCollectionReport { generatedAt, fromDate, toDate, organizations: [OrganizationPayments], grandTotal }
//     OrganizationPayments { id, name, invoiceType, payments: [PaymentRow], total }
//     PaymentRow { id, institutionId, institution, receivedBy, paymentMode, paidDate (date), remarks, amount }
//   400 BAD_DATE_RANGE, 404 unknown organization, 403 ORGANIZATION_NOT_ALLOWED
//   /institution-users/etpl/organizations -> [{ id, name }] (every organization the user may see; its ids are sent to both reports)
// organizationIds is a List: the server reads it as repeated keys, so the calls ask for repeatArrayParams.
export const renewalReportApi = {
  organizations: () => api.get(ENDPOINTS.INSTITUTION_USER.ORGANIZATIONS),
  renewals: (query) => api.get(ENDPOINTS.REPORT.RENEWALS, { params: query, repeatArrayParams: true }),
  paymentCollections: (query) => api.get(ENDPOINTS.REPORT.PAYMENT_COLLECTIONS, { params: query, repeatArrayParams: true }),
};
