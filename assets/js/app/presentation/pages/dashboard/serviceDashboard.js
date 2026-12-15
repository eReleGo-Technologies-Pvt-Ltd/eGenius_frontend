import { dashboardService, OVERVIEW_KIND } from '../../../business/dashboard/dashboardService.js';
import { formatRupees } from '../../../core/amountUtils.js';
import { enhanceDatePickers } from '../../components/formPlugins.js';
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
  function loadCollection(apiMonth) {
    const requestNumber = ++latestCollectionRequest;
    heading.textContent = dashboardService.collectionHeading(apiMonth);
    return loadSection(container, COLLECTION_CARDS, () => dashboardService.getPaymentCollectionSummary(apiMonth), {
      isCurrent: () => requestNumber === latestCollectionRequest,
      afterShown: (summary) => {
        heading.textContent = dashboardService.collectionHeading(summary.month);
        updatePaymentPieChart(summary.collection.amount, summary.renewal.amount);
      },
    });
  }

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
    loadCollection(dashboardService.currentMonth()),
    showAssociateOverview(container, OVERVIEW_KIND.TRANSACTION),
    showAssociateOverview(container, OVERVIEW_KIND.RENEWAL),
  ]);
}
