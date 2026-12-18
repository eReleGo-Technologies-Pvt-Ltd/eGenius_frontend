import { renewalReportApi } from '../../data/reports/renewalReportApi.js';
import { formatRupees } from '../../core/amountUtils.js';
import { formatDisplayDate, toApiDate } from '../../core/dateUtils.js';
import { ucwords } from '../../core/textUtils.js';
import { pageOfRows } from '../clientPaging.js';

// Renewal & Fee Report (Blade: institutionRenewalFeeReport, Laravel /etpl/institution-renewal-fee-report).
// The Laravel page asks one query; here two Java reports are merged per institute (see mergeInstitutes).
export const RENEWAL_SORT = Object.freeze({ ORGANIZATION: 'organization', INSTITUTION: 'institution', RENEWAL_DATE: 'renewalDate', TOTAL_COLLECTED: 'totalCollected' });

// The Blade's Type select values (the empty value is "All").
export const REPORT_TYPE = Object.freeze({ ALL: '', RENEWAL: 'renewal', COLLECTION: 'collection' });

export const MESSAGE = Object.freeze({
  NO_DATES: 'Please select both Date From and Date To',          // the Blade's Swal texts
  BAD_RANGE: 'Date To cannot be before Date From',
});
export const EMPTY_TEXT = 'No renewals due or fees collected for the selected period';   // the Blade's DataTables emptyTable text
export const EXPORT = Object.freeze({ columns: [0, 1, 2, 3, 4], fileName: 'institution-renewal-fee-report.xlsx' });

const NO_VALUE_TEXT = '-';
const RENEWED_STATUS = 'Renewed';                                // the Java status of an invoice that is renewed (Laravel: is_renewed is not NULL)
const INDIAN_LOCALE = 'en-IN';                                   // the Blade's Intl.NumberFormat('en-IN')

// Dates are typed as DD/MM/YYYY. Returns the first problem as the Blade's popup text, or '' when the dates are valid.
export function validateRenewalDates({ fromDate, toDate }) {
  const apiFrom = toApiDate(fromDate);
  const apiTo = toApiDate(toDate);
  if (!apiFrom || !apiTo) return MESSAGE.NO_DATES;
  return apiTo < apiFrom ? MESSAGE.BAD_RANGE : '';
}

// The Blade's heading: 'Report Results - <selected Type text> (<from> to <to>)'.
export const resultsHeading = ({ typeLabel, fromDate, toDate }) => `Report Results - ${typeLabel} (${fromDate} to ${toDate})`;

const compareText = (first, second) => String(first).localeCompare(String(second), undefined, { sensitivity: 'base' });

const includesInstitute = (type, { renewalDate, totalCollected }) => {
  const hasRenewal = renewalDate !== null;
  const hasCollection = totalCollected !== null;
  if (type === REPORT_TYPE.RENEWAL) return hasRenewal;
  if (type === REPORT_TYPE.COLLECTION) return hasCollection;
  return hasRenewal || hasCollection;
};

// Laravel joins both sides per institute and the Type only picks which institutes are listed.
//   renewals (GET reports/etpl/renewals): rows that are not Renewed (is_renewed IS NULL); Renewal Due Date = the earliest renewalDate of the institute.
//   payments (GET reports/etpl/payment-collections): Total Fees Collected = SUM(amount) of the institute. A payment with no institutionId cannot be joined
//   to an institute and is skipped (counted in skippedPaymentCount); so is a renewal row with no institutionId (skippedRenewalCount).
// Returns { rows: [{ organization, institution, renewalDate (d/m/Y or '-'), renewalSortValue, totalCollected (number), totalCollectedText }], skippedPaymentCount, skippedRenewalCount }.
export function mergeInstitutes({ renewalRows = [], organizations = [], type = REPORT_TYPE.ALL }) {
  const institutes = new Map();
  const instituteOf = (institutionId) => {
    if (!institutes.has(institutionId)) institutes.set(institutionId, { organization: '', institution: '', renewalDate: null, totalCollected: null });
    return institutes.get(institutionId);
  };
  let skippedRenewalCount = 0;
  let skippedPaymentCount = 0;

  renewalRows.filter((row) => row.status !== RENEWED_STATUS).forEach((row) => {
    if (!row.institutionId) { skippedRenewalCount += 1; return; }
    const institute = instituteOf(row.institutionId);
    institute.organization = row.organization || institute.organization;
    institute.institution = row.institution || institute.institution;
    if (row.renewalDate && (institute.renewalDate === null || row.renewalDate < institute.renewalDate)) institute.renewalDate = row.renewalDate;   // yyyy-MM-dd sorts as text
  });

  organizations.forEach(({ name, payments = [] }) => payments.forEach((payment) => {
    if (!payment.institutionId) { skippedPaymentCount += 1; return; }
    const institute = instituteOf(payment.institutionId);
    institute.organization = institute.organization || name || '';
    institute.institution = institute.institution || payment.institution || '';
    institute.totalCollected = (institute.totalCollected || 0) + (Number(payment.amount) || 0);
  }));

  const rows = [...institutes.values()]
    .filter((institute) => includesInstitute(type, institute))
    .map((institute) => ({
      organization: ucwords(institute.organization) || NO_VALUE_TEXT,
      institution: ucwords(institute.institution) || NO_VALUE_TEXT,
      renewalDate: formatDisplayDate(institute.renewalDate) || NO_VALUE_TEXT,    // d/m/Y, as the Blade
      renewalSortValue: institute.renewalDate || '',
      totalCollected: institute.totalCollected || 0,
      totalCollectedText: formatRupees(institute.totalCollected || 0, { locale: INDIAN_LOCALE }),
    }))
    .sort((first, second) => compareText(first.organization, second.organization) || compareText(first.institution, second.institution));
  return { rows, skippedPaymentCount, skippedRenewalCount };
}

export const renewalReportService = {
  // Every organization id the user may see (the page has no organization filter, so the report covers all of them).
  loadOrganizationIds: async () => ((await renewalReportApi.organizations()) || []).map(({ id }) => id),

  // search = { organizationIds, fromDate, toDate (DD/MM/YYYY), type }. Both reports are asked for whatever the Type is (Laravel joins both sides);
  // if either call fails the error is thrown (no partial table). Resolves what mergeInstitutes returns.
  async loadReport({ organizationIds, fromDate, toDate, type }) {
    const query = { organizationIds, fromDate: toApiDate(fromDate), toDate: toApiDate(toDate) };
    const [renewals, payments] = await Promise.all([renewalReportApi.renewals(query), renewalReportApi.paymentCollections(query)]);
    return mergeInstitutes({ renewalRows: (renewals || {}).rows || [], organizations: (payments || {}).organizations || [], type });
  },

  // DataTables did search / order / paging in the browser; this does the same on the loaded rows.
  pageOfReportRows: (rows, query) => pageOfRows(rows, query, {
    searchText: (row) => [row.organization, row.institution, row.renewalDate, row.totalCollectedText].join(' '),
    sortValue: (row, key) => ({
      [RENEWAL_SORT.ORGANIZATION]: row.organization,
      [RENEWAL_SORT.INSTITUTION]: row.institution,
      [RENEWAL_SORT.RENEWAL_DATE]: row.renewalSortValue,
      [RENEWAL_SORT.TOTAL_COLLECTED]: row.totalCollected,
    })[key],
  }),
};
