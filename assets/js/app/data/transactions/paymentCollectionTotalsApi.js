import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger (all GET, Bearer, no parameters, a plain array):
//   /payment-collections/etpl/invoice-totals    -> InvoiceTotalRow    { id, organizationName, institutionName, totalAmount }
//   /payment-collections/etpl/collection-totals -> CollectionTotalRow { id, organizationName, institutionName, totalInvoiceAmount, collectedAmount, collectedDate }
//   /payment-collections/etpl/pending-totals    -> PendingTotalRow    { id, organizationName, institutionName, totalInvoiceAmount, collectedAmount, pendingAmount }
export const paymentCollectionTotalsApi = {
  invoiceTotals: () => api.get(ENDPOINTS.PAYMENT_COLLECTION.INVOICE_TOTALS),
  collectionTotals: () => api.get(ENDPOINTS.PAYMENT_COLLECTION.COLLECTION_TOTALS),
  pendingTotals: () => api.get(ENDPOINTS.PAYMENT_COLLECTION.PENDING_TOTALS),
};
