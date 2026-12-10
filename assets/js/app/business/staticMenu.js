// The service (ETPL) sidebar of the Laravel dashboard, copied 1:1 (labels, order, icons, urls).
// Source: egenius-multitenant-dashboard/resources/views/ETPLSliderbar/sidebar.blade.php (commented-out Blade items are NOT included).
// "url" is the Laravel route; business/menuService.js maps it to a page of this project (unbuilt pages show as "Coming soon").
// Temporary: later the menu comes from the Java API again (see CONFIG.MENU_SOURCE).

// Shown only to the role "superadmin" (first item of the sidebar).
const SUPERADMIN_ITEMS = [
  { name: 'Menu Permission', icon: 'mdi-account-cog', url: '/etpl/service-module-permission', children: [] },
];

// The role "developer" sees ONLY these items.
const DEVELOPER_ITEMS = [
  { name: 'Module', icon: 'mdi-list-box', url: '/etpl/module', children: [] },
  { name: 'Payment Gateway', icon: 'mdi-credit-card', url: '/etpl/payment-gateway', children: [] },
  { name: 'Fee Category Label', icon: 'mdi-credit-card', url: '/etpl/fee-category-label', children: [] },
  { name: 'Actual Fee Category Label', icon: 'mdi-credit-card', url: '/etpl/actual-fee-category-label', children: [] },
];

// Every other role.
const STANDARD_ITEMS = [
  { name: 'Dashboard', icon: 'mdi-view-dashboard', url: '/etpl/dashboard', children: [] },
  { name: 'Organization/Institution', icon: 'mdi-school', url: '/etpl/organization', children: [] },
  { name: 'Users', icon: 'mdi-account-group', url: '/etpl/service-employee', children: [] },
  { name: 'Role', icon: 'mdi-account-tie', url: '/etpl/service-role', children: [] },
  { name: 'Transactions', icon: 'mdi-credit-card', url: '/etpl/transactions', children: [] },
  { name: 'Configurations', icon: 'mdi-cog', url: null, children: [
    { name: 'Room Type', url: '/etpl/room-type' },
    { name: 'Standard Year', url: '/etpl/standard-year' },
    { name: 'Room Category', url: '/etpl/room-category' },
    { name: 'Fee Category', url: '/etpl/fee-category' },
    { name: 'Document Header', url: '/etpl/document-header' },
    { name: 'Caste Category', url: '/etpl/caste-category' },
    { name: 'Fee Type', url: '/etpl/fee-type' },
    { name: 'Admission Type', url: '/etpl/admission-type' },
    { name: 'Blood Group', url: '/etpl/blood-group' },
    { name: 'Religion', url: '/etpl/religion' },
    { name: 'Standard', url: '/etpl/standard' },
    { name: 'Designation', url: '/etpl/designation' },
    { name: 'Division', url: '/etpl/division' },
    { name: 'Department', url: '/etpl/department' },
    { name: 'Nationality', url: '/etpl/nationality' },
    { name: 'Course Master', url: '/etpl/course-master' },
    { name: 'Academic Year', url: '/etpl/academic-year' },
    { name: 'Staff Subcategory', url: '/etpl/staff-sub-category' },
    { name: 'Fee Heading', url: '/etpl/fee-heading' },
    { name: 'Subject', url: '/etpl/subject' },
    { name: 'Role', url: '/etpl/role' },
    { name: 'Actual Fee Category', url: '/etpl/actual-fee-category' },
    { name: 'Actual Fee Heading', url: '/etpl/actual-fee-heading' },
    { name: 'Actual Fee Type', url: '/etpl/actual-fee-type' },
    { name: 'Sender & Entity Id Details', url: '/etpl/message-sender-entity' },
    { name: 'Message Credit Details', url: '/etpl/message-credit-details' },
  ] },
  { name: 'Institute Academic Mapping', icon: 'mdi-school', url: '/etpl/academic-year-mapping', children: [] },
  { name: 'Institution Fee Type Mapping', icon: 'mdi-credit-card', url: '/etpl/institution-fee-type-mapping', children: [] },
  { name: 'Institution Notification', icon: 'mdi-credit-card', url: '/etpl/institution-notification', children: [] },
  { name: 'Create Superadmin', icon: 'mdi-account', url: '/etpl/create-user', children: [] },
  { name: 'Template Subcategory', icon: 'mdi-table', url: '/etpl/template-subcategory', children: [] },
  { name: 'Content Pages', icon: 'mdi-file-document', url: '/etpl/content-pages', children: [] },
  { name: 'Dynamic Templates', icon: 'mdi-table', url: '/etpl/dynamic-template', children: [] },
  { name: 'Subject Activity', icon: 'mdi-library', url: '/etpl/subject-activities', children: [] },
  { name: 'Fee Import', icon: 'mdi-import', url: '/etpl/fee-import', children: [] },
  { name: 'Template Settings', icon: 'mdi-table', url: null, children: [
    { name: 'SMS Template Setting', url: '/etpl/sms-template' },
    { name: 'Email Template Setting', url: '/etpl/email-template' },
  ] },
  { name: 'Institution Certificate Mapping', icon: 'mdi-text-box', url: '/etpl/institution-certificate-mapping', children: [] },
  { name: 'Quotes', icon: 'mdi-forum', url: '/etpl/quotes', children: [] },
  { name: 'Module Tutorial', icon: 'mdi-book-open', url: '/etpl/module-tutorial', children: [] },
  { name: 'General Settings', icon: 'mdi-book-open', url: '/etpl/general-settings', children: [] },
  { name: 'Reports', icon: 'mdi-chart-pie', url: null, children: [
    { name: 'Transaction Reports', url: '/etpl/outstanding-payment-reports' },
    { name: 'Product And Module Reports', url: '/etpl/product-and-modules-report' },
    { name: 'Module Usage Reports', url: '/etpl/module-usage-report' },
    { name: 'Renewal & Fee Report', url: '/etpl/institution-renewal-fee-report' },
  ] },
  { name: 'Student Counts', icon: 'mdi-account-group', url: '/etpl/student-counts', children: [] },
];

const SUPERADMIN_ROLE = 'superadmin';
const DEVELOPER_ROLE = 'developer';
const normalizeRole = (roleLabel) => String(roleLabel || '').trim().toLowerCase();

// Same rules as the Blade: superadmin gets "Menu Permission" on top; developer gets its own short list, everyone else the full list.
export function buildStaticMenu(roleLabel) {
  const role = normalizeRole(roleLabel);
  const items = role === DEVELOPER_ROLE ? DEVELOPER_ITEMS : STANDARD_ITEMS;
  return role === SUPERADMIN_ROLE ? [...SUPERADMIN_ITEMS, ...items] : [...items];
}
