// Pure date helpers (no DOM). The API sends dates as yyyy-MM-dd; the old Laravel lists show them as d/m/Y.
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function formatDisplayDate(isoDate) {
  const match = ISO_DATE.exec(String(isoDate || ''));
  return match ? `${match[3]}/${match[2]}/${match[1]}` : String(isoDate || '');
}


// The Student Counts day list shows dates as PHP date('d-m-Y'): 2026-12-15 -> 15-12-2026. Anything else is shown as sent.
export function formatDashDate(isoDate) {
  const match = ISO_DATE.exec(String(isoDate || ''));
  return match ? `${match[3]}-${match[2]}-${match[1]}` : String(isoDate || '');
}

// The pages show and type dates as DD/MM/YYYY (bootstrap-datetimepicker); the API wants yyyy-MM-dd. Returns null for an impossible date.
const DISPLAY_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export function toApiDate(displayDate) {
  const match = DISPLAY_DATE.exec(String(displayDate || ''));
  if (!match) return null;
  const [, day, month, year] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const isRealDate = date.getUTCFullYear() === Number(year) && date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day);
  return isRealDate ? `${year}-${month}-${day}` : null;
}

// The report pages show "Generated Time" as PHP date('d/m/Y H:i:s') (24-hour clock); the digits of the API date-time are shown as sent.
export function formatDisplayDateTime24(isoDateTime) {
  const match = ISO_DATE_TIME.exec(String(isoDateTime || ''));
  if (!match) return String(isoDateTime || '');
  const [, year, month, day, hours, minutes, seconds] = match;
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}

// The old Laravel lists show date-times as d/m/Y h:i:s A. The API sends yyyy-MM-ddTHH:mm:ss (any fraction or zone is ignored: the digits are shown as sent).
const ISO_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})/;
const HOURS_ON_CLOCK = 12;

export function formatDisplayDateTime(isoDateTime) {
  const match = ISO_DATE_TIME.exec(String(isoDateTime || ''));
  if (!match) return String(isoDateTime || '');
  const [, year, month, day, hours24, minutes, seconds] = match;
  const hours = Number(hours24) % HOURS_ON_CLOCK || HOURS_ON_CLOCK;
  const meridiem = Number(hours24) < HOURS_ON_CLOCK ? 'AM' : 'PM';
  return `${day}/${month}/${year} ${String(hours).padStart(2, '0')}:${minutes}:${seconds} ${meridiem}`;
}
