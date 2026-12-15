// Money text shared by the Transactions pages (no DOM).

const RUPEE_SYMBOL = '₹';
const NOT_A_NUMBER_TEXT = '-';
const DEFAULT_LOCALE = 'en-US';

// The Blade's Helper::formatAmountAsIndianRupees(): rounded to whole rupees (halves away from zero) with thousands separators;
// anything that is not a number (the ledger sends none for a payment's debit) shows as "-".
// options.locale (default 'en-US', the Transactions pages) picks the digit grouping; the dashboard passes 'en-IN' (lakh / crore grouping, like the Blade's Intl.NumberFormat('en-IN')).
// options.fractionDigits (default 0: whole rupees) keeps up to that many decimals, only when the amount has them (the PO form's hint shows paise).
export function formatRupees(amount, { locale = DEFAULT_LOCALE, fractionDigits = 0 } = {}) {
  if (amount === null || amount === undefined || amount === '' || !Number.isFinite(Number(amount))) return NOT_A_NUMBER_TEXT;
  const number = Number(amount);
  const scale = 10 ** fractionDigits;
  const rounded = Math.sign(number) * Math.round(Math.abs(number) * scale) / scale;
  return `${RUPEE_SYMBOL}${rounded.toLocaleString(locale, { maximumFractionDigits: fractionDigits })}`;
}
