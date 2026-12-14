import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger (all GET, Bearer):
//   /reports/etpl/interested-products and /interested-modules ?institutionIds=&fromDate=&toDate= (dates yyyy-MM-dd) -> InterestReport { generatedAt, rows: InterestRow }
//   /reports/etpl/module-usage -> ModuleUsageList { generatedAt, institutes }; /reports/etpl/module-usage/{institutionId} -> ModuleUsageDetail { institute, modules }
// institutionIds is a List: the server reads it as repeated keys, so the call asks for repeatArrayParams.
export const reportApi = {
  interestedProducts: (query) => api.get(ENDPOINTS.REPORT.INTERESTED_PRODUCTS, { params: query, repeatArrayParams: true }),
  interestedModules: (query) => api.get(ENDPOINTS.REPORT.INTERESTED_MODULES, { params: query, repeatArrayParams: true }),
  moduleUsage: () => api.get(ENDPOINTS.REPORT.MODULE_USAGE),
  moduleUsageOf: (institutionId) => api.get(ENDPOINTS.REPORT.MODULE_USAGE_OF(encodeURIComponent(institutionId))),
};
