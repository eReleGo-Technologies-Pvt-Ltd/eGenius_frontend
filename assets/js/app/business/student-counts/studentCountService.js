import { studentCountApi } from '../../data/student-counts/studentCountApi.js';
import { pageUrl } from '../../core/config.js';
import { ApiError } from '../../core/errors.js';
import { formatDashDate } from '../../core/dateUtils.js';
import { pageOfRows } from '../clientPaging.js';

// Student Counts (Blade: StudentCounts/getStudentCounts and StudentCounts/viewMonthlyCounts, Laravel /etpl/student-counts and /etpl/view-student-counts).

const VIEW_PAGE = 'pages/student-counts/view-student-counts.html';
const BAD_VIEW_REQUEST = 'The student counts link is not valid. Please open the page again from Student Counts.';
const toOption = ({ id, name }) => ({ value: id, label: name });
const toYearOption = (year) => ({ value: year, label: year });
const toCount = (value) => parseInt(value, 10) || 0;                     // the Blade's parseInt(...) || 0

// ----- Column keys of the three tables (the headers the user can order by) -----
export const INSTITUTION_SORT = Object.freeze({ ORGANIZATION: 'organization', INSTITUTION: 'institution', CONTRACT_YEAR: 'contractYear', TOTAL: 'total', ACTIVE: 'active', INACTIVE: 'inactive' });
export const MONTH_SORT = Object.freeze({ MONTH: 'month', TOTAL: 'total', ACTIVE: 'active', INACTIVE: 'inactive' });
export const DAY_SORT = Object.freeze({ DATE: 'date', TOTAL: 'total', ACTIVE: 'active' });   // the Blade does not let the Inactive column be ordered

// ----- Export To Excel (the Blade's ExcelJS code of each button) -----
export const EXPORT = Object.freeze({
  INSTITUTION_WISE: { columns: [0, 1, 2, 3, 4, 5, 6], fileName: 'StudentCounts.xlsx', sheetName: 'Student Counts', title: 'STUDENT COUNTS' },
  MONTH_WISE: { columns: [0, 1, 2, 3, 4], fileName: 'Monthwise_Student_Count.xlsx', sheetName: 'Monthwise Student Count', title: 'MONTHWISE STUDENT COUNT', subtitlePrefix: '' },
  DAY_WISE: { columns: [0, 1, 2, 3, 4], fileName: 'Datewise_Student_Count.xlsx', sheetName: 'Datewise Student Count', title: 'DATEWISE STUDENT COUNT', subtitlePrefix: ' ' },
});
export const SERIAL_HEADER = 'S.N.';                                      // the day sheet's first header (the table says "Sl No")
const TITLE_FONT_SIZE = 14;
const TITLE_ROW_HEIGHT = 25;
const SUBTITLE_FONT_SIZE = 10;
export const EXPORT_COLUMN_WIDTH = 20;

// The rows above the header: the main sheet has the title only; the month and day sheets also have "organization | institute | contract year" (bordered).
export function exportTitleRows(exportConfig, context) {
  if (!context) return [{ text: exportConfig.title, fontSize: TITLE_FONT_SIZE, rowHeight: TITLE_ROW_HEIGHT }];
  const subtitle = `${exportConfig.subtitlePrefix}${context.organizationName} | ${context.institutionName} | ${context.contractYear}`;
  return [
    { text: exportConfig.title, fontSize: TITLE_FONT_SIZE, rowHeight: TITLE_ROW_HEIGHT, bordered: true },
    { text: subtitle, fontSize: SUBTITLE_FONT_SIZE, bordered: true },
  ];
}

// ----- Main page -----
const searchTextOf = (values) => values.map(String).join(' ');

export const studentCountService = {
  // Laravel index(): { organizations, institutions, contractYears } as dropdown options [{ value, label }].
  async loadFilters() {
    const filters = (await studentCountApi.filters()) || {};
    return {
      organizations: (filters.organizations || []).map(toOption),
      institutions: (filters.institutions || []).map(toOption),
      contractYears: (filters.contractYears || []).map(toYearOption),
    };
  },

  // The Blade asks only when an organization is chosen.
  async loadInstitutions(organizationIds) {
    if (!organizationIds.length) return [];
    return ((await studentCountApi.institutions(organizationIds)) || []).map(toOption);
  },

  // The Blade asks only when an institute is chosen; it lists the years oldest first (JavaScript's default sort) and selects the present one.
  // Resolves { contractYears: [option], presentContractYear: string ('' when none) }.
  async loadContractYears(organizationIds, institutionIds) {
    if (!institutionIds.length) return { contractYears: [], presentContractYear: '' };
    const result = (await studentCountApi.contractYears(organizationIds, institutionIds)) || {};
    return { contractYears: [...(result.contractYears || [])].sort().map(toYearOption), presentContractYear: result.presentContractYear || '' };
  },

  // The three cards: total is active + inactive, as the Blade adds them.
  async loadOverall() {
    const counts = (await studentCountApi.overall()) || {};
    const active = toCount(counts.activeStudents);
    const inactive = toCount(counts.inactiveStudents);
    return { total: active + inactive, active, inactive };
  },

  // Resolves [{ organizationId, organizationName, institutionId, institutionName, contractYear, total, active, inactive }]
  async loadInstitutionWise({ organizationIds, institutionIds, contractYears }) {
    const rows = (await studentCountApi.institutionWise({ organizationIds, institutionIds, contractYears })) || [];
    return rows.map((row) => ({
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      institutionId: row.institutionId,
      institutionName: row.institutionName,
      contractYear: row.contractYear,
      total: row.totalStudents,
      active: row.activeStudents,
      inactive: row.inactiveStudents,
    }));
  },

  // The eye icon of a row: Laravel /etpl/view-student-counts/{organization}/{institution}/{contractYear}
  viewUrl({ organizationId, institutionId, contractYear }) {
    const url = new URL(pageUrl(VIEW_PAGE));
    url.searchParams.set('organizationId', organizationId);
    url.searchParams.set('institutionId', institutionId);
    url.searchParams.set('contractYear', contractYear);
    return url.href;
  },

  // DataTables did search / order / paging in the browser; this does the same on the loaded rows.
  pageOfInstitutionRows: (rows, query) => pageOfRows(rows, query, {
    searchText: (row) => searchTextOf([row.organizationName, row.institutionName, row.contractYear, row.total, row.active, row.inactive]),
    sortValue: (row, key) => ({
      [INSTITUTION_SORT.ORGANIZATION]: row.organizationName,
      [INSTITUTION_SORT.INSTITUTION]: row.institutionName,
      [INSTITUTION_SORT.CONTRACT_YEAR]: row.contractYear,
      [INSTITUTION_SORT.TOTAL]: row.total,
      [INSTITUTION_SORT.ACTIVE]: row.active,
      [INSTITUTION_SORT.INACTIVE]: row.inactive,
    })[key],
  }),

  // ----- View page -----
  // ?organizationId=&institutionId=&contractYear= -> { organizationId, institutionId, contractYear }; anything missing throws a validation error.
  parseViewRequest(search) {
    const params = new URLSearchParams(search);
    const request = { organizationId: params.get('organizationId'), institutionId: params.get('institutionId'), contractYear: params.get('contractYear') };
    if (!request.organizationId || !request.institutionId || !request.contractYear) throw new ApiError({ message: BAD_VIEW_REQUEST, code: 'VALIDATION' });
    return request;
  },

  // Resolves { organizationName, institutionName, message, rows: [{ month (yyyy-MM), monthLabel, total, active, inactive }] }. message is set when there are no rows.
  async loadMonths({ organizationId, institutionId, contractYear }) {
    const result = (await studentCountApi.months(organizationId, institutionId, contractYear)) || {};
    return {
      organizationName: result.organizationName || '',
      institutionName: result.institutionName || '',
      message: result.message || '',
      rows: (result.rows || []).map((row) => ({ month: row.month, monthLabel: row.monthLabel, total: row.totalStudents, active: row.activeStudents, inactive: row.inactiveStudents })),
    };
  },

  // Resolves [{ isoDate, date (d-m-Y), total, active, inactive }] of one month ('yyyy-MM').
  async loadDays({ organizationId, institutionId, contractYear }, month) {
    const result = (await studentCountApi.days(organizationId, institutionId, contractYear, month)) || {};
    return (result.rows || []).map((row) => ({ isoDate: row.date, date: formatDashDate(row.date), total: row.totalStudents, active: row.activeStudents, inactive: row.inactiveStudents }));
  },

  // The Blade's offcanvas title.
  dailyCountTitle: (monthLabel) => `Daily Count - ${monthLabel}`,

  pageOfMonthRows: (rows, query) => pageOfRows(rows, query, {
    searchText: (row) => searchTextOf([row.monthLabel, row.total, row.active, row.inactive]),
    sortValue: (row, key) => ({ [MONTH_SORT.MONTH]: row.month, [MONTH_SORT.TOTAL]: row.total, [MONTH_SORT.ACTIVE]: row.active, [MONTH_SORT.INACTIVE]: row.inactive })[key],
  }),

  pageOfDayRows: (rows, query) => pageOfRows(rows, query, {
    searchText: (row) => searchTextOf([row.date, row.total, row.active, row.inactive]),
    sortValue: (row, key) => ({ [DAY_SORT.DATE]: row.isoDate, [DAY_SORT.TOTAL]: row.total, [DAY_SORT.ACTIVE]: row.active })[key],
  }),
};
