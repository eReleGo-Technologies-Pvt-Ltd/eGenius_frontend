import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger (all GET, Bearer, tag Student Counts):
//   /student-counts/etpl -> StudentCountFilters { organizations, institutions: [{ id, name }], contractYears: [string] }
//   /student-counts/etpl/overall -> { totalStudents, activeStudents, inactiveStudents }
//   /student-counts/etpl/institutions?organizationIds= -> [{ id, name }]
//   /student-counts/etpl/contract-years?organizationIds=&institutionIds= -> { contractYears, presentContractYear }
//   /student-counts/etpl/institution-wise?organizationIds=&institutionIds=&contractYears= -> [InstitutionCountRow]
//   /student-counts/etpl/{organizationId}/{institutionId}/{contractYear}/months -> { organizationName, institutionName, fromDate, toDate, rows: [MonthCountRow], message }
//   /student-counts/etpl/{organizationId}/{institutionId}/{contractYear}/months/{month} (yyyy-MM) -> { ..., rows: [DayCountRow], message }
// The three array query parameters are Lists: the server reads them as repeated keys, so those calls ask for repeatArrayParams.
export const studentCountApi = {
  filters: () => api.get(ENDPOINTS.STUDENT_COUNT.FILTERS),
  overall: () => api.get(ENDPOINTS.STUDENT_COUNT.OVERALL),
  institutions: (organizationIds) => api.get(ENDPOINTS.STUDENT_COUNT.INSTITUTIONS, { params: { organizationIds }, repeatArrayParams: true }),
  contractYears: (organizationIds, institutionIds) => api.get(ENDPOINTS.STUDENT_COUNT.CONTRACT_YEARS, { params: { organizationIds, institutionIds }, repeatArrayParams: true }),
  institutionWise: ({ organizationIds, institutionIds, contractYears }) =>
    api.get(ENDPOINTS.STUDENT_COUNT.INSTITUTION_WISE, { params: { organizationIds, institutionIds, contractYears }, repeatArrayParams: true }),
  months: (organizationId, institutionId, contractYear) => api.get(ENDPOINTS.STUDENT_COUNT.MONTHS(organizationId, institutionId, contractYear)),
  days: (organizationId, institutionId, contractYear, month) => api.get(ENDPOINTS.STUDENT_COUNT.DAYS(organizationId, institutionId, contractYear, month)),
};
