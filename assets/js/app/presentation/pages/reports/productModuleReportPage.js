import { buildInterestReportQuery, INTEREST_TYPE, reportService, todayDisplayDate, validateInterestSearch } from '../../../business/reports/reportService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, clearValidation, resetForm, validateRequired } from '../../../core/formUtils.js';
import { enhanceDatePickers, enhanceSelectPickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { fillSelectOptions } from '../../components/selectOptions.js';

const RESULT_PAGE = 'pages/reports/interest-report.html';
const POPUP_NAME = 'print_popup';
const POPUP_FEATURES = 'width=1000,height=800';                 // the Blade's window.open('', 'print_popup', 'width=1000,height=800')

// One entry per radio option: its card, its form and the ids the Blade gives them.
const REPORTS = {
  otherProducts: { type: INTEREST_TYPE.PRODUCTS, card: 'other_products', form: 'otherProductsForm', institute: 'institute_other_products', fromDate: 'from_date_other_products', toDate: 'to_date_other_products' },
  unusedModules: { type: INTEREST_TYPE.MODULES, card: 'unused_modules', form: 'otherModulesForm', institute: 'institute_other_modules', fromDate: 'from_date_other_modules', toDate: 'to_date_other_modules' },
};

const byId = (id) => document.getElementById(id);
const elementsOf = (report) => ({
  card: byId(report.card),
  form: byId(report.form),
  instituteSelect: byId(report.institute),
  fromDateInput: byId(report.fromDate),
  toDateInput: byId(report.toDate),
});
const reports = Object.fromEntries(Object.entries(REPORTS).map(([value, report]) => [value, { ...report, ...elementsOf(report) }]));

// The Blade's resetForm(): form values, bootstrap-select, date pickers (emptied) and validation.
function resetReportForm({ form, fromDateInput, toDateInput }) {
  resetForm(form);
  enhanceSelectPickers(form);
  fromDateInput.value = '';
  toDateInput.value = '';
  clearValidation(form);
}

function showReport(selectedValue) {
  Object.entries(reports).forEach(([value, report]) => {
    const selected = value === selectedValue;
    report.card.classList.toggle('d-none', !selected);
    if (!selected) resetReportForm(report);
  });
}

document.querySelectorAll('input[type=radio][name=inlineRadioOptions]').forEach((radio) => {
  radio.addEventListener('change', () => { if (radio.checked && reports[radio.value]) showReport(radio.value); });
});

// The Blade posts the form into the 'print_popup' window; here that window opens the result page. It is opened inside the click (popup blockers).
function openResultPage(type, search) {
  const resultWindow = window.open('', POPUP_NAME, POPUP_FEATURES);
  const url = pageUrl(`${RESULT_PAGE}?${buildInterestReportQuery(type, search)}`);
  if (resultWindow) resultWindow.location.href = url;
  else window.location.href = url;
}

function startReport({ type, form, instituteSelect, fromDateInput, toDateInput }) {
  validateRequired(form);
  const search = {
    institutionIds: [...instituteSelect.selectedOptions].map((option) => option.value),
    fromDate: fromDateInput.value.trim(),
    toDate: toDateInput.value.trim(),
  };
  const message = validateInterestSearch(search);
  if (message) { popup.error(message); return; }
  openResultPage(type, search);
}

Object.values(reports).forEach((report) => {
  report.fromDateInput.value = todayDisplayDate();               // the Blade's value="{{ date('d/m/Y') }}"
  report.toDateInput.value = todayDisplayDate();
  enhanceDatePickers(report.form);
  clearInvalidOnInput(report.form);
  report.form.addEventListener('submit', (event) => { event.preventDefault(); startReport(report); });
});

async function loadInstitutes() {
  const options = await reportService.loadInstitutes();
  Object.values(reports).forEach(({ form, instituteSelect }) => {
    fillSelectOptions(instituteSelect, options);
    enhanceSelectPickers(form);
  });
}

loadInstitutes().catch(reportError);
