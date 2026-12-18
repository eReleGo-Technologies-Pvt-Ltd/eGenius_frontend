import { menuApi } from '../data/menuApi.js';
import { authService } from './auth/authService.js';
import { CONFIG, pageUrl } from '../core/config.js';
// Menu source is set by CONFIG.MENU_SOURCE: static = the fixed Laravel sidebar (staticMenu.js), api = the role menu permissions from the Java API.
import { buildStaticMenu } from './staticMenu.js';

const MENU_SOURCE_STATIC = 'static';

// API menu url  ->  page in THIS project (path from the project root). Add a line each time you build a page.
// Anything not listed is shown as "coming soon" (disabled) – never a broken link.
export const menuUrlMap = {
  '/etpl/dashboard': 'pages/dashboard.html',
  '/etpl/organization': 'pages/organization/organization.html',
  '/etpl/transactions': 'pages/transactions/transaction.html',
  '/etpl/transactions/totalPoAmount': 'pages/transactions/transaction-list.html?type=totalPoAmount',
  '/etpl/transactions/totalReceivedAmount': 'pages/transactions/transaction-list.html?type=totalReceivedAmount',
  '/etpl/transactions/totalPendingAmount': 'pages/transactions/transaction-list.html?type=totalPendingAmount',
  '/etpl/transactions/inactiveTotalPoAmount': 'pages/transactions/transaction-list.html?type=inactiveTotalPoAmount',
  '/etpl/transactions/inactiveTotalReceivedAmount': 'pages/transactions/transaction-list.html?type=inactiveTotalReceivedAmount',
  '/etpl/transactions/inactiveTotalPendingAmount': 'pages/transactions/transaction-list.html?type=inactiveTotalPendingAmount',
  '/etpl/transactions/thisMonthTotalPoAmount': 'pages/transactions/transaction-list.html?type=thisMonthTotalPoAmount',
  '/etpl/transactions/lastMonthTotalPoAmount': 'pages/transactions/transaction-list.html?type=lastMonthTotalPoAmount',
  '/etpl/transactions/financialYearTotalPoAmount': 'pages/transactions/transaction-list.html?type=financialYearTotalPoAmount',
  '/etpl/transactions/overallTotalPoAmount': 'pages/transactions/transaction-list.html?type=overallTotalPoAmount',
  '/etpl/transactions/thisMonthTotalPaymentReceived': 'pages/transactions/transaction-list.html?type=thisMonthTotalPaymentReceived',
  '/etpl/transactions/lastMonthTotalPaymentReceived': 'pages/transactions/transaction-list.html?type=lastMonthTotalPaymentReceived',
  '/etpl/transactions/financialYearTotalPaymentReceived': 'pages/transactions/transaction-list.html?type=financialYearTotalPaymentReceived',
  '/etpl/transactions/overallTotalPaymentReceived': 'pages/transactions/transaction-list.html?type=overallTotalPaymentReceived',
  '/etpl/transactions/overdueForLastThirtyDays': 'pages/transactions/transaction-list.html?type=overdueForLastThirtyDays',
  '/etpl/transactions/overdueForLastNinetyDays': 'pages/transactions/transaction-list.html?type=overdueForLastNinetyDays',
  '/etpl/transactions/overdueForLastOneHundredEightyDays': 'pages/transactions/transaction-list.html?type=overdueForLastOneHundredEightyDays',
  '/etpl/transactions/overdueForBeyondOneHundredEightyDays': 'pages/transactions/transaction-list.html?type=overdueForBeyondOneHundredEightyDays',
  '/etpl/transactions/totalPaymentCollection': 'pages/transactions/transaction-list.html?type=totalPaymentCollection',
  '/etpl/transactions/totalPaymentRenewal': 'pages/transactions/transaction-list.html?type=totalPaymentRenewal',
  '/etpl/transactions/totalPaymentConsolidated': 'pages/transactions/transaction-list.html?type=totalPaymentConsolidated',
  '/etpl/service-employee': 'pages/configurations/service-employee.html',
  '/etpl/create-user': 'pages/configurations/create-user.html',
  '/etpl/service-role': 'pages/configurations/service-roles.html',
  '/etpl/service-module-permission': 'pages/configurations/service-module-permission.html',
  '/etpl/religion': 'pages/configurations/religion.html',
  '/etpl/nationality': 'pages/configurations/nationality.html',
  '/etpl/blood-group': 'pages/configurations/blood-group.html',
  '/etpl/caste-category': 'pages/configurations/caste-category.html',
  '/etpl/admission-type': 'pages/configurations/admission-type.html',
  '/etpl/division': 'pages/configurations/division.html',
  '/etpl/department': 'pages/configurations/department.html',
  '/etpl/designation': 'pages/configurations/designation.html',
  '/etpl/room-type': 'pages/configurations/room-type.html',
  '/etpl/room-category': 'pages/configurations/room-category.html',
  '/etpl/standard': 'pages/configurations/standard.html',
  '/etpl/standard-year': 'pages/configurations/standard-year.html',
  '/etpl/fee-category-label': 'pages/configurations/fee-category-label.html',
  '/etpl/fee-category': 'pages/configurations/fee-category.html',
  '/etpl/fee-type': 'pages/configurations/fee-type.html',
  '/etpl/fee-heading': 'pages/configurations/fee-heading.html',
  '/etpl/general-settings': 'pages/general-settings/general-settings.html',
  '/etpl/academic-year': 'pages/configurations/academic-year.html',
  '/etpl/role': 'pages/configurations/role.html',
  '/etpl/subject': 'pages/configurations/subject.html',
  '/etpl/staff-sub-category': 'pages/configurations/staff-sub-category.html',
  '/etpl/module': 'pages/developer/module.html',
  '/etpl/subject-activities': 'pages/configurations/subject-activities.html',
  '/etpl/academic-year-mapping': 'pages/configurations/academic-year-mapping.html',
  '/etpl/institution-fee-type-mapping': 'pages/configurations/institution-fee-type-mapping.html',
  '/etpl/fee-import': 'pages/fee-import/fee-import.html',
  '/etpl/course-master': 'pages/configurations/course-master.html',
  '/etpl/template-subcategory': 'pages/templates/template-subcategory.html',
  '/etpl/module-tutorial': 'pages/module-tutorial/module-tutorial.html',
  '/etpl/message-sender-entity': 'pages/configurations/sender-entity.html',
  '/etpl/sms-template': 'pages/templates/sms-templates.html',
  '/etpl/document-header': 'pages/configurations/document-header.html',
  '/etpl/email-template': 'pages/templates/email-templates.html',
  '/etpl/content-pages': 'pages/templates/content-pages.html',
  '/etpl/message-credit-details': 'pages/configurations/message-credits.html',
  '/etpl/institution-certificate-mapping': 'pages/certificates-notifications/institution-certificate-mapping.html',
  '/etpl/dynamic-template': 'pages/templates/dynamic-templates.html',
  '/etpl/institution-notification': 'pages/certificates-notifications/institution-notification.html',
  '/etpl/product-and-modules-report': 'pages/reports/product-and-modules-report.html',
  '/etpl/module-usage-report': 'pages/reports/module-usage-report.html',
  '/etpl/institution-renewal-fee-report': 'pages/reports/renewal-fee-report.html',
  '/etpl/student-counts': 'pages/student-counts/student-counts.html',
};

function resolveHref(url) {
  if (typeof url !== 'string') return null;
  const page = menuUrlMap[url.replace(/\/+$/, '')];
  return page ? pageUrl(page) : null;
}

// TODO(UNVERIFIED): confirm with the Java team how to tell a central admin from an institute user
// (whoami.account.guard / profile.type). Until then: no institution => central admin.
function isCentralAdmin(currentUser) {
  return !(currentUser && currentUser.institution && currentUser.institution.id);
}

// TODO(UNVERIFIED): confirm the real role value ('superadmin' came from the old Laravel sidebar).
const SUPERADMIN_ROLE = 'superadmin';

const labelOf = (item) => item.name || item.label || '';
function toViewItem(item) {
  const children = Array.isArray(item.subMenu) ? item.subMenu.map(toViewItem) : [];
  return { name: labelOf(item), icon: item.icon || '', href: resolveHref(item.url), children };
}

// Static menu entry (Laravel route) -> view item with a link to the page of this project (or null = "Coming soon").
const toStaticViewItem = (item) => ({
  name: item.name,
  icon: item.icon || '',
  href: resolveHref(item.url),
  children: (item.children || []).map(toStaticViewItem),
});

export const menuService = {
  // Returns { roleLabel, items[] } – a plain view model, no DOM.
  async loadSidebar() {
    const currentUser = await authService.getCurrentUser({ refresh: true });
    const roleLabel = (currentUser && currentUser.role && (currentUser.role.label || currentUser.role.id)) || '';

    // Temporary: the same fixed sidebar as the Laravel dashboard (superadmin / developer rules included).
    // To use the role's menu permissions again (GET /menu/central or /institutions/{id}/menu), set CONFIG.MENU_SOURCE = 'api'.
    if (CONFIG.MENU_SOURCE === MENU_SOURCE_STATIC) return { roleLabel, items: buildStaticMenu(roleLabel).map(toStaticViewItem) };

    const data = isCentralAdmin(currentUser)
      ? await menuApi.central()
      : await menuApi.institution(currentUser.institution.id);

    // As in the old Laravel sidebar: Dashboard always; Service Menu Permission only for superadmin.
    const fixedItems = [{ name: 'Dashboard', icon: 'dashboard', href: CONFIG.PAGES.HOME, children: [] }];
    if (roleLabel === SUPERADMIN_ROLE) {
      fixedItems.push({ name: 'Service Menu Permission', icon: 'dashboard', href: resolveHref('/etpl/service-module-permission'), children: [] });
    }
    const apiItems = ((data && data.menu) || []).map(toViewItem);
    return { roleLabel, items: fixedItems.concat(apiItems) };
  },
};
