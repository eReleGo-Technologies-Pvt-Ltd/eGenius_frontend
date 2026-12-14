import { reportApi } from '../../data/reports/reportApi.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';
import { ApiError } from '../../core/errors.js';
import { formatDisplayDateTime24, toApiDate } from '../../core/dateUtils.js';
import { ucwords } from '../../core/textUtils.js';

// ----- Product And Module Reports (Blade Reports/productAndModulesReport + otherProductReportData + otherModulesReportData) -----
export const INTEREST_TYPE = Object.freeze({ PRODUCTS: 'products', MODULES: 'modules' });

// Each Blade partial has its own title, item column and file name.
const INTEREST_REPORTS = {
  [INTEREST_TYPE.PRODUCTS]: { title: 'Report on Customer Interest in Other Products', itemHeader: 'PRODUCT', fileName: 'other-product-report', load: reportApi.interestedProducts },
  [INTEREST_TYPE.MODULES]: { title: 'Report on Customer Interest in Other Module', itemHeader: 'MODULE', fileName: 'other-module-report', load: reportApi.interestedModules },
};

const MESSAGE = {
  NO_INSTITUTE: 'Please select at least one institute',        // the Blade's Swal texts
  NO_FROM_DATE: 'Please select From Date',
  NO_TO_DATE: 'Please select To Date',
  BAD_RANGE: 'From Date should be before or equal to To Date',
  BAD_REQUEST: 'The report request is not valid. Please open the report again from Product And Module Reports.',
};
const API_DATE = /^\d{4}-\d{2}-\d{2}$/;
const GENERATED_TIME_LABEL = 'Generated Time : ';
const FILE_HOURS_ON_CLOCK = 12;                                  // PHP date('h') is the 12-hour clock
const twoDigits = (number) => String(number).padStart(2, '0');

const toInstituteOption = ({ id, name }) => ({ value: id, label: name });

// Dates are typed as DD/MM/YYYY. Returns the first problem as the Blade's popup text, or '' when the search is valid.
export function validateInterestSearch({ institutionIds, fromDate, toDate }) {
  if (!institutionIds.length) return MESSAGE.NO_INSTITUTE;
  if (!fromDate) return MESSAGE.NO_FROM_DATE;
  if (!toDate) return MESSAGE.NO_TO_DATE;
  const apiFrom = toApiDate(fromDate);
  const apiTo = toApiDate(toDate);
  return !apiFrom || !apiTo || apiFrom > apiTo ? MESSAGE.BAD_RANGE : '';
}

// The query string of the result page: ?type=products|modules&institutionIds=a&institutionIds=b&fromDate=yyyy-MM-dd&toDate=yyyy-MM-dd
export function buildInterestReportQuery(type, { institutionIds, fromDate, toDate }) {
  const query = new URLSearchParams({ type });
  institutionIds.forEach((institutionId) => query.append('institutionIds', institutionId));
  query.set('fromDate', toApiDate(fromDate));
  query.set('toDate', toApiDate(toDate));
  return query.toString();
}

// Reads that query string back: { type, query: { institutionIds, fromDate, toDate } }. Throws a validation error for anything else.
export function parseInterestReportRequest(search) {
  const params = new URLSearchParams(search);
  const type = params.get('type');
  const institutionIds = params.getAll('institutionIds').filter(Boolean);
  const fromDate = params.get('fromDate') || '';
  const toDate = params.get('toDate') || '';
  const valid = INTEREST_REPORTS[type] && institutionIds.length && API_DATE.test(fromDate) && API_DATE.test(toDate);
  if (!valid) throw new ApiError({ message: MESSAGE.BAD_REQUEST, code: 'VALIDATION' });
  return { type, query: { institutionIds, fromDate, toDate } };
}

// The Blade's file name suffix: PHP date('dmYhi').
export function interestFileSuffix(now = new Date()) {
  const hours = now.getHours() % FILE_HOURS_ON_CLOCK || FILE_HOURS_ON_CLOCK;
  return `${twoDigits(now.getDate())}${twoDigits(now.getMonth() + 1)}${now.getFullYear()}${twoDigits(hours)}${twoDigits(now.getMinutes())}`;
}

// PHP date('d/m/Y'): today in the date pickers' format.
export const todayDisplayDate = (now = new Date()) => `${twoDigits(now.getDate())}/${twoDigits(now.getMonth() + 1)}/${now.getFullYear()}`;

const toInterestRow = ({ institution, item, user, contactNo, email }) => ({
  institution: ucwords(institution),
  item: ucwords(item),
  user: user || '',
  contactNo: contactNo || '',
  email: email || '',
});

export const reportService = {
  loadInstitutes: async () => (await institutionOptionApi.institutes()).map(toInstituteOption),

  // Resolves { title, itemHeader, generatedText, fileName, rows: [{ institution, item, user, contactNo, email }] } (rows may be empty).
  async loadInterestReport({ type, query }) {
    const config = INTEREST_REPORTS[type];
    const report = (await config.load(query)) || {};
    return {
      title: config.title,
      itemHeader: config.itemHeader,
      generatedText: `${GENERATED_TIME_LABEL}${formatDisplayDateTime24(report.generatedAt)}`,
      fileName: config.fileName,
      rows: (report.rows || []).map(toInterestRow),
    };
  },
};

// ----- Module Usage Reports (Blade Reports/moduleUsesReport) -----
const ACTIVE_STATUS = 'ACTIVE';                                  // the Java UNKNOWN shows as Inactive, like any status that is not ACTIVE
const NO_VALUE_TEXT = '-';
const MODULE_USAGE_TITLE = 'Module Usage List Of ';
const DAYS_COLUMN_KEY = 'days';
const NO_DAYS_SORT_VALUE = Number.POSITIVE_INFINITY;             // rows without days sort after the others when ascending

const toInstituteCard = (institute) => {
  const active = institute.status === ACTIVE_STATUS;
  return {
    id: institute.id,
    name: ucwords(institute.name),
    statusText: active ? 'Active' : 'Inactive',
    statusColor: active ? 'success' : 'danger',
    commonlyUsed: institute.commonlyUsed,
    intermittentlyUsed: institute.intermittentlyUsed,
    rarelyUsed: institute.rarelyUsed,
  };
};

// The Blade's category.replace('-', ' ').toUpperCase() (first '-' only).
const formatCategory = (category) => String(category || '').replace('-', ' ').toUpperCase();

// The Blade shows tbl_module.display_name: the Java ModuleUsageRow.moduleName (moduleLabel is the module code).
const toUsageRow = ({ moduleName, category, usage, daysSinceLastUse }) => {
  const hasDays = daysSinceLastUse !== null && daysSinceLastUse !== undefined;
  return { module: moduleName, category: formatCategory(category), usage, days: hasDays ? daysSinceLastUse : NO_VALUE_TEXT, daysSortValue: hasDays ? daysSinceLastUse : NO_DAYS_SORT_VALUE };
};

// DataTables did search / order / paging in the browser; this does the same on the loaded rows.
// query = { page, size, search?, sort?: 'days,asc' | 'days,desc' } -> { content, totalElements, totalPages }
export function pageOfUsageRows(rows, { page, size, search, sort }) {
  const term = (search || '').toLowerCase();
  let matching = term ? rows.filter((row) => [row.module, row.category, row.usage, row.days].some((value) => String(value).toLowerCase().includes(term))) : [...rows];
  const [sortKey, direction] = (sort || '').split(',');
  if (sortKey === DAYS_COLUMN_KEY) {
    matching.sort((first, second) => (first.daysSortValue === second.daysSortValue ? 0 : first.daysSortValue < second.daysSortValue ? -1 : 1));
    if (direction === 'desc') matching = matching.reverse();
  }
  return { content: matching.slice(page * size, (page + 1) * size), totalElements: matching.length, totalPages: Math.ceil(matching.length / size) };
}

export const moduleUsageService = {
  DAYS_COLUMN_KEY,
  loadInstitutes: async () => (((await reportApi.moduleUsage()) || {}).institutes || []).map(toInstituteCard),

  // Resolves { title, rows: [{ module, category, usage, days, daysSortValue }] }
  async loadDetail(institutionId) {
    const detail = (await reportApi.moduleUsageOf(institutionId)) || {};
    return { title: `${MODULE_USAGE_TITLE}${(detail.institute || {}).name || ''}`, rows: (detail.modules || []).map(toUsageRow) };
  },
};
