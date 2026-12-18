// The ONLY place for backend API paths (relative to CONFIG.API_BASE_URL + CONFIG.API_VERSION).
// Java path shape: /<resource>/etpl/... (for example /religions/etpl, /religions/etpl/{id}); read from the Swagger on 2026-12-08.
// To add an endpoint: add it here, then use it in a data/*Api.js file.
// Group = one resource, named after its data file (religionApi -> RELIGION). BASE = the resource's base path;
// other keys are UPPER_SNAKE: strings when static, arrow functions taking the params when dynamic.
export const ENDPOINTS = Object.freeze({
  // Auth
  AUTH: Object.freeze({
    FORGOT_PASSWORD: '/auth/password/forgot',
    IMPERSONATE: '/auth/impersonate',
    IMPERSONATE_HANDOFF: '/auth/impersonate/handoff',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    RESET_PASSWORD: '/auth/password/reset',
    SWITCH: '/auth/switch',
    WHOAMI: '/auth/whoami',
  }),

  // Master data
  ACADEMIC_YEAR: Object.freeze({ BASE: '/academic-years/etpl' }),
  ACADEMIC_YEAR_MAPPING: Object.freeze({ BASE: '/academic-year-mappings/etpl' }),
  ADMISSION_TYPE: Object.freeze({ BASE: '/admission-types/etpl' }),
  BLOOD_GROUP: Object.freeze({ BASE: '/blood-groups/etpl' }),
  CASTE_CATEGORY: Object.freeze({ BASE: '/caste-categories/etpl' }),
  COURSE_MASTER: Object.freeze({
    BASE: '/course-masters/etpl',
    BOARDS: '/course-masters/etpl/boards',
    INSTITUTION_TYPES: '/course-masters/etpl/institution-types',
    COURSES: '/course-masters/etpl/courses',
    STREAMS: '/course-masters/etpl/streams',
    COMBINATIONS: '/course-masters/etpl/combinations',
  }),
  DEPARTMENT: Object.freeze({ BASE: '/departments/etpl' }),
  DESIGNATION: Object.freeze({ BASE: '/designations/etpl' }),
  DIVISION: Object.freeze({ BASE: '/divisions/etpl' }),
  DOCUMENT_HEADER: Object.freeze({ BASE: '/document-headers/etpl' }),
  FEE_CATEGORY: Object.freeze({
    BASE: '/fee-categories/etpl',
    LABELS: '/fee-categories/etpl/labels',
  }),
  FEE_CATEGORY_LABEL: Object.freeze({ BASE: '/fee-category-labels/etpl' }),
  FEE_HEADING: Object.freeze({
    BASE: '/fee-headings/etpl',
    CATEGORIES: '/fee-headings/etpl/categories',
  }),
  FEE_IMPORT: Object.freeze({
    BASE: '/fee-import/etpl',
    ACADEMIC_YEARS: '/fee-import/etpl/academic-years',
    SAMPLE: '/fee-import/etpl/sample',
  }),
  FEE_TYPE: Object.freeze({ BASE: '/fee-types/etpl' }),
  GENERAL_SETTINGS: Object.freeze({ BASE: '/general-settings/etpl' }),
  INSTITUTION_FEE_TYPE_MAPPING: Object.freeze({
    BASE: '/institution-fee-type-mappings/etpl',
    FEE_TYPES: '/institution-fee-type-mappings/etpl/fee-types',
  }),
  INSTITUTION_OPTION: Object.freeze({ INSTITUTES: '/options/etpl/institutes' }),
  MODULE_TUTORIAL: Object.freeze({
    BASE: '/module-tutorials/etpl',
    MODULES: '/module-tutorials/etpl/modules',
    TOGGLE_STATUS: (id) => `/module-tutorials/etpl/${id}/status`,
  }),
  NATIONALITY: Object.freeze({ BASE: '/nationalities/etpl' }),
  RELIGION: Object.freeze({ BASE: '/religions/etpl' }),
  ROOM_CATEGORY: Object.freeze({ BASE: '/room-categories/etpl' }),
  ROOM_TYPE: Object.freeze({ BASE: '/room-types/etpl' }),
  SERVICE_MODULE_PERMISSION: Object.freeze({
    BASE: '/service-module-permissions/etpl',
    FORM: '/service-module-permissions/etpl/form',
  }),
  SERVICE_EMPLOYEE: Object.freeze({
    BASE: '/service-employees/etpl',
    TOGGLE_STATUS: (id) => `/service-employees/etpl/${id}/toggle-status`,
    ROLE_OPTIONS: '/options/etpl/service-roles',
    REPORTING_MANAGER_OPTIONS: '/options/etpl/service-employees',
  }),
  SERVICE_ROLE: Object.freeze({ BASE: '/service-roles/etpl' }),
  STAFF_SUB_CATEGORY: Object.freeze({
    BASE: '/staff-sub-categories/etpl',
    STAFF_CATEGORIES: '/staff-sub-categories/etpl/staff-categories',
  }),
  STANDARD: Object.freeze({ BASE: '/standards/etpl' }),
  STANDARD_YEAR: Object.freeze({ BASE: '/standard-years/etpl' }),
  SUBJECT: Object.freeze({
    BASE: '/subjects/etpl',
    TYPES: '/subjects/etpl/types',
  }),
  SUBJECT_ACTIVITY: Object.freeze({
    ACTIVITY: (activityId) => `/subject-activities/etpl/activities/${activityId}`,
    BASE: '/subject-activities/etpl',
    SUBJECTS: '/subject-activities/etpl/subjects',
  }),

  // Organization / Institution
  BUSINESS_ASSOCIATE: Object.freeze({ OF_INSTITUTE: '/public/etpl/business-associates' }),
  DYNAMIC_URL: Object.freeze({
    CHECK: '/dynamic-urls/etpl/check',
    GENERATE: '/dynamic-urls/etpl/generate',
  }),
  INSTITUTE: Object.freeze({
    BASE: '/institutes/etpl',
    RENEWAL: (id) => `/institutes/etpl/${id}/renewal`,
    TOGGLE_STATUS: (id) => `/institutes/etpl/${id}/toggle-status`,
  }),
  INSTITUTION_COURSE: Object.freeze({ BASE: '/institution-courses/etpl' }),
  INSTITUTION_POC: Object.freeze({ BASE: '/institution-pocs/etpl' }),
  INSTITUTION_USER: Object.freeze({
    BASE: '/institution-users/etpl',
    ORGANIZATIONS: '/institution-users/etpl/organizations',
    INSTITUTES: '/institution-users/etpl/institutes',
    GENDERS: '/institution-users/etpl/genders',
  }),
  ORGANIZATION: Object.freeze({
    BASE: '/organizations/etpl',
    ADDRESS: (id) => `/organizations/etpl/${id}/address`,
    BULK_UPDATE: '/organizations/etpl/bulk-update',
    BULK_UPDATE_SAMPLE: '/organizations/etpl/bulk-update/sample',
    COUNTS: '/organizations/etpl/counts',
    DESIGNATIONS: '/organizations/etpl/designations',
    SEARCH: '/organizations/etpl/search',
  }),
  ORGANIZATION_MANAGEMENT: Object.freeze({ BASE: '/organization-managements/etpl' }),
  PINCODE: Object.freeze({ BY_CODE: (pincode) => `/pincodes/${encodeURIComponent(pincode)}` }),

  // Transactions (reached from the Organization list)
  PAYMENT_RECEIVED: Object.freeze({ BASE: '/payments-received/etpl' }),
  PO_RECEIVED: Object.freeze({ BASE: '/po-received/etpl' }),
  TRANSACTION: Object.freeze({
    LEDGER_OF_INSTITUTION: '/transactions/etpl/ledger',
    PO_MODULE_OPTIONS: '/module-tutorials/etpl/modules',
  }),

  // Dashboard (the ETPL dashboard cards)
  DASHBOARD: Object.freeze({
    INSTITUTION_SUMMARY: '/dashboard/etpl/institution-summary',
    PO_RECEIVED_SUMMARY: '/dashboard/etpl/po-received-summary',
    PAYMENT_RECEIVED_SUMMARY: '/dashboard/etpl/payment-received-summary',
    PAYMENT_COLLECTION_SUMMARY: '/dashboard/etpl/payment-collection-summary',
    OVERDUE_SUMMARY: '/dashboard/etpl/overdue-summary',
    PO_AMOUNTS: '/dashboard/etpl/po-amounts',
    RECEIVED_AMOUNTS: '/dashboard/etpl/received-amounts',
    PENDING_AMOUNTS: '/dashboard/etpl/pending-amounts',
    OVERDUE_AMOUNTS: '/dashboard/etpl/overdue-amounts',
    COLLECTION_AMOUNTS: '/dashboard/etpl/collection-amounts',
    CONSOLIDATED_AMOUNTS: '/dashboard/etpl/consolidated-amounts',
    ASSOCIATE_TRANSACTION_OVERVIEW: '/dashboard/etpl/associate-transaction-overview',
    ASSOCIATE_TRANSACTIONS: '/dashboard/etpl/associate-transactions',
    ASSOCIATE_RENEWAL_OVERVIEW: '/dashboard/etpl/associate-renewal-overview',
    ASSOCIATE_RENEWALS: '/dashboard/etpl/associate-renewals',
  }),

  // Reports (the sidebar group "Reports")
  REPORT: Object.freeze({
    INTERESTED_PRODUCTS: '/reports/etpl/interested-products',
    INTERESTED_MODULES: '/reports/etpl/interested-modules',
    MODULE_USAGE: '/reports/etpl/module-usage',
    MODULE_USAGE_OF: (institutionId) => `/reports/etpl/module-usage/${institutionId}`,
    INSTITUTION_RENEWAL_FEES: '/reports/etpl/institution-renewal-fees',
  }),

  // Student Counts (Laravel /etpl/student-counts and /etpl/view-student-counts)
  STUDENT_COUNT: Object.freeze({
    FILTERS: '/student-counts/etpl',
    OVERALL: '/student-counts/etpl/overall',
    INSTITUTIONS: '/student-counts/etpl/institutions',
    CONTRACT_YEARS: '/student-counts/etpl/contract-years',
    INSTITUTION_WISE: '/student-counts/etpl/institution-wise',
    MONTHS: (organizationId, institutionId, contractYear) =>
      `/student-counts/etpl/${encodeURIComponent(organizationId)}/${encodeURIComponent(institutionId)}/${encodeURIComponent(contractYear)}/months`,
    DAYS: (organizationId, institutionId, contractYear, month) =>
      `/student-counts/etpl/${encodeURIComponent(organizationId)}/${encodeURIComponent(institutionId)}/${encodeURIComponent(contractYear)}/months/${encodeURIComponent(month)}`,
  }),

  // Certificates / Notifications
  CERTIFICATE_MAPPING: Object.freeze({
    BASE: '/institution-certificate-mappings/etpl',
    TOKENS: '/institution-certificate-mappings/etpl/tokens',
  }),
  DYNAMIC_TEMPLATE: Object.freeze({ BASE: '/dynamic-templates/etpl' }),
  INSTITUTION_NOTIFICATION: Object.freeze({ BASE: '/institution-notifications/etpl' }),

  // Templates / Messaging
  EMAIL_TEMPLATE: Object.freeze({ BASE: '/email-templates/etpl' }),
  MESSAGE_CREDIT: Object.freeze({
    BASE: '/message-credit-details/etpl',
    CREDITS: (institutionId) => `/message-credit-details/etpl/${institutionId}`,
  }),
  SENDER_ENTITY: Object.freeze({ BASE: '/sender-entities/etpl' }),
  SMS_TEMPLATE: Object.freeze({
    BASE: '/sms-templates/etpl',
    SENDER_IDS: '/options/etpl/sender-ids',
  }),
  TEMPLATE_OPTION: Object.freeze({
    CATEGORIES: '/options/etpl/template-categories',
    MODULES: '/options/etpl/sms-modules',
    ROLES: '/options/etpl/roles',
    SUBCATEGORIES: '/options/etpl/template-subcategories',
  }),
  TEMPLATE_SUBCATEGORY: Object.freeze({ BASE: '/template-subcategories/etpl' }),
  TEMPLATE_TOKEN: Object.freeze({ BASE: '/template-tokens/etpl' }),

  // Menu / Modules / Content
  CONTENT_PAGE: Object.freeze({
    BASE: '/content-pages/etpl',
    TOGGLE_STATUS: (id) => `/content-pages/etpl/${id}/toggle-status`,
  }),
  MENU: Object.freeze({
    CENTRAL: '/menu/central',
    INSTITUTION: (institutionId) => `/institutions/${institutionId}/menu`,
  }),
  MODULE: Object.freeze({
    BASE: '/modules/etpl',
    INSTITUTION_MODULES: '/modules/etpl/institution-modules',
    OPTIONS: '/modules/etpl/options',
  }),
  ROLE: Object.freeze({
    BASE: '/roles/etpl',
    LABELS: '/roles/etpl/role-labels',
  }),
});
