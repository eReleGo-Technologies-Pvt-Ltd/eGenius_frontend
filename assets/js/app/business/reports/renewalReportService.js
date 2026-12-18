import { renewalReportApi } from '../../data/reports/renewalReportApi.js';
import { formatRupees } from '../../core/amountUtils.js';
import { formatDisplayDate, toApiDate } from '../../core/dateUtils.js';
import { ucwords } from '../../core/textUtils.js';
import { pageOfRows } from '../clientPaging.js';

// Renewal & Fee Report (Blade: institutionRenewalFeeReport; Laravel POST /etpl/institution-renewal-fee-report-data).
// One Java call does what the Laravel query does: GET reports/etpl/institution-renewal-fees.
export const RENEWAL_SORT = Object.freeze({
  ORGANIZATION: 'organization', INSTITUTION: 'institution', RENEWAL_DATE: 'renewalDate',
  RENEWAL_DUE_AMOUNT: 'renewalDueAmount', TOTAL_COLLECTED: 'totalCollected', TOTAL_TDS: 'totalTds', TOTAL_FINAL_AMOUNT: 'totalFinalAmount',
});

// The Blade's Type select values (the empty value is "All").
export const REPORT_TYPE = Object.freeze({ ALL: '', RENEWAL: 'renewal', COLLECTION: 'collection' });

export const MESSAGE = Object.freeze({
  NO_DATES: 'Please select both Date From and Date To',          // the Blade's Swal texts
  BAD_RANGE: 'Date To cannot be before Date From',
});
export const EMPTY_TEXT = 'No renewals due or fees collected for the selected period';   // the Blade's DataTables emptyTable text
export const EXPORT = Object.freeze({ columns: [0, 1, 2, 3, 4, 5, 6, 7], fileName: 'institution-renewal-fee-report.xlsx' });

const NO_VALUE_TEXT = '-';
const INDIAN_LOCALE = 'en-IN';                                   // the Blade's Intl.NumberFormat('en-IN')
const money = (amount) => formatRupees(amount, { locale: INDIAN_LOCALE });
const amountOrZero = (value) => Number(value) || 0;             // the controller sends 0 for a missing amount

// Dates are typed as DD/MM/YYYY. Returns the first problem as the Blade's popup text, or '' when the dates are valid.
export function validateRenewalDates({ fromDate, toDate }) {
  const apiFrom = toApiDate(fromDate);
  const apiTo = toApiDate(toDate);
  if (!apiFrom || !apiTo) return MESSAGE.NO_DATES;
  return apiTo < apiFrom ? MESSAGE.BAD_RANGE : '';
}

// The Blade's heading: 'Report Results - <selected Type text> (<from> to <to>)'.
export const resultsHeading = ({ typeLabel, fromDate, toDate }) => `Report Results - ${typeLabel} (${fromDate} to ${toDate})`;

// Laravel's controller mapping: organization / institution in ucwords, renewalDueDate as d/m/Y or '-', the four amounts as numbers (0 when null).
// The server's order (organization, then institute) is kept. Returns [{ organization, institution, renewalDate, renewalSortValue, renewalDueAmount, totalCollected, totalTds, totalFinalAmount, *Text }].
export function mapInstitutionRenewalFees(rows = []) {
  return rows.map((row) => {
    const renewalDueAmount = amountOrZero(row.renewalDueAmount);
    const totalCollected = amountOrZero(row.totalCollected);
    const totalTds = amountOrZero(row.totalTds);
    const totalFinalAmount = amountOrZero(row.totalFinalAmount);
    return {
      organization: ucwords(row.organization || ''),
      institution: ucwords(row.institution || ''),
      renewalDate: formatDisplayDate(row.renewalDueDate) || NO_VALUE_TEXT,
      renewalSortValue: row.renewalDueDate || '',
      renewalDueAmount, totalCollected, totalTds, totalFinalAmount,
      renewalDueAmountText: money(renewalDueAmount),
      totalCollectedText: money(totalCollected),
      totalTdsText: money(totalTds),
      totalFinalAmountText: money(totalFinalAmount),
    };
  });
}

export const renewalReportService = {
  // search = { fromDate, toDate (DD/MM/YYYY), type }. A failed call throws (no partial table). Resolves { rows }.
  async loadReport({ fromDate, toDate, type }) {
    const data = await renewalReportApi.institutionRenewalFees({ dateFrom: toApiDate(fromDate), dateTo: toApiDate(toDate), type });
    return { rows: mapInstitutionRenewalFees(data || []) };
  },

  // DataTables did search / order / paging in the browser; this does the same on the loaded rows.
  pageOfReportRows: (rows, query) => pageOfRows(rows, query, {
    searchText: (row) => [row.organization, row.institution, row.renewalDate, row.renewalDueAmountText, row.totalCollectedText, row.totalTdsText, row.totalFinalAmountText].join(' '),
    sortValue: (row, key) => ({
      [RENEWAL_SORT.ORGANIZATION]: row.organization,
      [RENEWAL_SORT.INSTITUTION]: row.institution,
      [RENEWAL_SORT.RENEWAL_DATE]: row.renewalSortValue,
      [RENEWAL_SORT.RENEWAL_DUE_AMOUNT]: row.renewalDueAmount,
      [RENEWAL_SORT.TOTAL_COLLECTED]: row.totalCollected,
      [RENEWAL_SORT.TOTAL_TDS]: row.totalTds,
      [RENEWAL_SORT.TOTAL_FINAL_AMOUNT]: row.totalFinalAmount,
    })[key],
  }),
};
