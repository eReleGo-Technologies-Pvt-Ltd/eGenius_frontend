import { dashboardApi } from '../../data/dashboard/dashboardApi.js';
import { authService } from '../auth/authService.js';

// ETPL dashboard (Blade: ETPLUsersAuthController::dashboard, etpl/serviceDashboard + etpl/dashboard).

// Blade: only the role labelled exactly 'developer' gets the Developer Dashboard; every other role gets the service dashboard.
const DEVELOPER_ROLE_LABEL = 'developer';

// The month picker shows MM/YYYY; the API takes yyyy-MM.
const PICKER_MONTH = /^(\d{2})\/(\d{4})$/;
const API_MONTH = /^(\d{4})-(\d{2})$/;
const MONTHS_IN_YEAR = 12;
const MONTH_PAD = 2;
const MONTH_NAME_LOCALE = 'en-US';

export const dashboardService = {
  // currentUser.role.label is the same field the user menu shows (authService.getCurrentUser()).
  async isDeveloper() {
    const currentUser = await authService.getCurrentUser();
    return Boolean(currentUser.role) && currentUser.role.label === DEVELOPER_ROLE_LABEL;
  },

  getInstitutionSummary: () => dashboardApi.institutionSummary(),
  getPoReceivedSummary: () => dashboardApi.poReceivedSummary(),
  getPaymentCollectionSummary: (month) => dashboardApi.paymentCollectionSummary(month),

  // Blade: moment().format('YYYY-MM')
  currentMonth(now = new Date()) {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(MONTH_PAD, '0')}`;
  },

  // '12/2026' (the picker) -> '2026-12'; null when it is not a month.
  toApiMonth(pickerText) {
    const match = PICKER_MONTH.exec(String(pickerText || ''));
    if (!match || Number(match[1]) < 1 || Number(match[1]) > MONTHS_IN_YEAR) return null;
    return `${match[2]}-${match[1]}`;
  },

  // '2026-12' -> 'December 2026' (Blade: moment().format('MMMM YYYY')); anything else is shown as it is.
  monthLabel(apiMonth) {
    const match = API_MONTH.exec(String(apiMonth || ''));
    if (!match) return String(apiMonth || '');
    const monthName = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
      .toLocaleString(MONTH_NAME_LOCALE, { month: 'long', timeZone: 'UTC' });
    return `${monthName} ${match[1]}`;
  },

  // Blade: "Collection Overview Of {MMMM YYYY}"
  collectionHeading(apiMonth) {
    return `Collection Overview Of ${this.monthLabel(apiMonth)}`;
  },
};
