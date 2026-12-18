import { dashboardService, OVERVIEW_KIND } from '../../../business/dashboard/dashboardService.js';
import { formatRupees } from '../../../core/amountUtils.js';
import { clearDatePicker, enhanceDatePickers } from '../../components/formPlugins.js';
import { reportError } from '../../components/reportError.js';
import { showAssociateOverview } from './associateOverview.js';
import { resetPaymentPieChart, updatePaymentPieChart } from './paymentPieChart.js';

// The service dashboard (Blade: etpl/serviceDashboard). Each section loads on its own: one failing request leaves the others filled.

const MONTH_PICKER_FORMAT = 'MM/YYYY';
const MONTH_PICKER_VIEW = 'months';
const MONTH_PICKER_SELECTOR = '#monthYearPicker';
const MONEY_OPTIONS = { locale: 'en-IN' };       // Blade: Intl.NumberFormat('en-IN')
const NOT_LOADED_TEXT = '-';                     // a card whose request failed
const HEADING_ID = 'collectionOverviewHeading';
const OVERALL_BUTTON_LOCK_MS = 1000;              // Blade showSpinner(): the Overall button spins and is disabled for one second

// Collection Overview card link -> the card list it opens (Blade lines 1382-1384, set after each load).
const COLLECTION_LINKS = [
  ['collectionDetailsLink', 'totalPaymentCollection'],
  ['renewalDetailsLink', 'totalPaymentRenewal'],
  ['consolidatedDetailsLink', 'totalPaymentConsolidated'],
];

const count = (value) => String(value || 0);                                        // Blade: x || 0
const money = (value) => formatRupees(value, MONEY_OPTIONS);                        // Blade: formatAmountAsIndianRupees(x)
const moneyOrZero = (value) => formatRupees(value || 0, MONEY_OPTIONS);             // Blade: formatAmountAsIndianRupees(x ? x : 0)

// element id -> text of one card (summary = the response's data)
const INSTITUTION_CARDS = [
  ['totalActiveInstitution', (s) => count(s.active.institutionCount)],
  ['totalPoReceivedAmount', (s) => money(s.active.poReceivedAmount)],
  ['totalPaymentReceivedAmount', (s) => money(s.active.paymentReceivedAmount)],
  ['totalPendingAmount', (s) => money(s.active.pendingAmount)],
  ['totalInActiveInstitution', (s) => count(s.inactive.institutionCount)],
  ['inactiveTotalPoReceivedAmount', (s) => money(s.inactive.poReceivedAmount)],
  ['inactiveTotalPaymentReceivedAmount', (s) => money(s.inactive.paymentReceivedAmount)],
  ['inactiveTotalPendingAmount', (s) => money(s.inactive.pendingAmount)],
];

const PO_RECEIVED_CARDS = [
  ['thisMonthTotalInstitutionsOfPOReceived', (s) => count(s.thisMonth.institutionCount)],
  ['thisMonthInvoiceValueOfPOReceived', (s) => moneyOrZero(s.thisMonth.poReceivedAmount)],
  ['lastMonthTotalInstitutionsOfPOReceived', (s) => count(s.lastMonth.institutionCount)],
  ['lastMonthInvoiceValueOfPOReceived', (s) => moneyOrZero(s.lastMonth.poReceivedAmount)],
  ['financialYearTotalInstitutionsOfPOReceived', (s) => count(s.financialYear.institutionCount)],
  ['financialYearInvoiceValueOfPOReceived', (s) => moneyOrZero(s.financialYear.poReceivedAmount)],
  ['totalInstitutionsOfPOReceived', (s) => count(s.total.institutionCount)],
  ['totalInvoiceValueOfPOReceived', (s) => moneyOrZero(s.total.poReceivedAmount)],
];

// Blade: fetchPaymentReceivedDashboardData
const PAYMENT_RECEIVED_CARDS = [
  ['thisMonthTotalInstitutionsOfPaymentReceived', (s) => count(s.thisMonth.institutionCount)],
  ['thisMonthInvoiceValueOfPaymentReceived', (s) => moneyOrZero(s.thisMonth.paymentReceivedAmount)],
  ['lastMonthTotalInstitutionsOfPaymentReceived', (s) => count(s.lastMonth.institutionCount)],
  ['lastMonthInvoiceValueOfPaymentReceived', (s) => moneyOrZero(s.lastMonth.paymentReceivedAmount)],
  ['financialYearTotalInstitutionsOfPaymentReceived', (s) => count(s.financialYear.institutionCount)],
  ['financialYearInvoiceValueOfPaymentReceived', (s) => moneyOrZero(s.financialYear.paymentReceivedAmount)],
  ['totalInstitutionsOfPaymentReceived', (s) => count(s.total.institutionCount)],
  ['totalInvoiceValueOfPaymentReceived', (s) => moneyOrZero(s.total.paymentReceivedAmount)],
];

// Blade: fetchPaymentOverdueDashboardData
const OVERDUE_CARDS = [
  ['lastThirtyDaysInstitutionCount', (s) => count(s.last30Days.institutionCount)],
  ['lastThirtyDaysOverDueAmount', (s) => moneyOrZero(s.last30Days.overdueAmount)],
  ['lastNinetyDaysInstitutionCount', (s) => count(s.days31To90.institutionCount)],
  ['lastNinetyDaysOverDueAmount', (s) => moneyOrZero(s.days31To90.overdueAmount)],
  ['lastOneEightyDaysInstitutionCount', (s) => count(s.days91To180.institutionCount)],
  ['lastOneEightyDaysOverDueAmount', (s) => moneyOrZero(s.days91To180.overdueAmount)],
  ['beyondOneEightyDaysInstitutionCount', (s) => count(s.beyond180Days.institutionCount)],
  ['beyondOneEightyDaysOverDueAmount', (s) => moneyOrZero(s.beyond180Days.overdueAmount)],
];

const COLLECTION_CARDS = [
  ['totalInstitutionsOfPaymentCollection', (s) => count(s.collection.institutionCount)],
  ['totalAmountOfPaymentCollection', (s) => moneyOrZero(s.collection.amount)],
  ['totalInstitutionsOfPaymentRenewal', (s) => count(s.renewal.institutionCount)],
  ['totalAmountOfPaymentRenewal', (s) => moneyOrZero(s.renewal.amount)],
  ['totalInstitutionsOfPaymentConsolidated', (s) => count(s.consolidated.institutionCount)],
  ['totalAmountOfPaymentConsolidated', (s) => moneyOrZero(s.consolidated.amount)],
];

// textContent replaces the loading spinner of the card.
function showCards(container, cards, summary) {
  cards.forEach(([id, textOf]) => { container.querySelector(`#${id}`).textContent = textOf(summary); });
}

function showCardsNotLoaded(container, cards) {
  cards.forEach(([id]) => { container.querySelector(`#${id}`).textContent = NOT_LOADED_TEXT; });
}

// One section: fetch, fill its cards, or "-" in every card and the red error popup.
// isCurrent() (default: always) tells whether the answer still matters (a newer month was picked meanwhile): an old answer is dropped.
async function loadSection(container, cards, fetchSummary, { afterShown, isCurrent = () => true } = {}) {
  try {
    const summary = await fetchSummary();
    if (!isCurrent()) return;
    showCards(container, cards, summary);
    if (afterShown) afterShown(summary);
  } catch (error) {
    if (!isCurrent()) return;
    showCardsNotLoaded(container, cards);
    reportError(error);
  }
}

export function showServiceDashboard(container) {
  resetPaymentPieChart();
  const heading = container.querySelector(`#${HEADING_ID}`);
  let latestCollectionRequest = 0;

  // Blade: fetchPaymentCollectionDashboardData(selectedDate) + the heading; an older answer never overwrites a newer month.
  // apiMonth null = every month (Overall Summary: allTime=true).
  function loadCollection(apiMonth) {
    const requestNumber = ++latestCollectionRequest;
    heading.textContent = dashboardService.collectionHeading(apiMonth);
    return loadSection(container, COLLECTION_CARDS, () => dashboardService.getPaymentCollectionSummary(apiMonth), {
      isCurrent: () => requestNumber === latestCollectionRequest,
      afterShown: (summary) => {
        if (apiMonth) heading.textContent = dashboardService.collectionHeading(summary.month);
        COLLECTION_LINKS.forEach(([id, type]) => container.querySelector(`#${id}`).setAttribute('href', dashboardService.collectionListUrl(type, apiMonth)));
        updatePaymentPieChart(summary.collection.amount, summary.renewal.amount);
      },
    });
  }

  const picker = container.querySelector(MONTH_PICKER_SELECTOR);
  const overallButton = container.querySelector('#overallCollectionData');
  const overallSpinner = container.querySelector('#spinnerCollection');
  overallButton.addEventListener('click', () => {
    overallSpinner.hidden = false;
    overallButton.disabled = true;
    setTimeout(() => { overallSpinner.hidden = true; overallButton.disabled = false; }, OVERALL_BUTTON_LOCK_MS);
    clearDatePicker(picker);
    loadCollection(null);
  });

  enhanceDatePickers(container, {
    selector: MONTH_PICKER_SELECTOR,
    format: MONTH_PICKER_FORMAT,
    viewMode: MONTH_PICKER_VIEW,
    defaultToday: true,
    onChange: (pickerText) => {
      const apiMonth = dashboardService.toApiMonth(pickerText);
      if (apiMonth) loadCollection(apiMonth);
    },
  });

  // Blade: everything loads when the page opens.
  return Promise.all([
    loadSection(container, INSTITUTION_CARDS, dashboardService.getInstitutionSummary),
    loadSection(container, PO_RECEIVED_CARDS, dashboardService.getPoReceivedSummary),
    loadSection(container, PAYMENT_RECEIVED_CARDS, dashboardService.getPaymentReceivedSummary),
    loadSection(container, OVERDUE_CARDS, dashboardService.getOverdueSummary),
    loadCollection(dashboardService.currentMonth()),
    showAssociateOverview(container, OVERVIEW_KIND.TRANSACTION),
    showAssociateOverview(container, OVERVIEW_KIND.RENEWAL),
  ]);
}
