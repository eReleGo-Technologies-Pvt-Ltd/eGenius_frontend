// Date-times of the PO received / payment received forms.
// The pages show them like the Blade: DD/MM/YYYY HH:mm:ss when loaded, DD/MM/YYYY h:mm A when picked (bootstrap-datetimepicker).
// The API (Swagger date-time) wants yyyy-MM-ddTHH:mm:ss.
export const DATE_TIME_PICKER_FORMAT = 'DD/MM/YYYY h:mm A';

const ISO_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/;
const DISPLAY_DATE_TIME = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{1,2}):(\d{2})(?::(\d{2}))?(?: ?(AM|PM))?$/i;
const HOURS_ON_CLOCK = 12;
const LAST_HOUR = 23;
const LAST_MINUTE_OR_SECOND = 59;

const pad = (value) => String(value).padStart(2, '0');

// API date-time -> the text the Blade shows (d/m/Y H:i:s). Anything else is shown as sent.
export function toFormDateTime(isoDateTime) {
  const match = ISO_DATE_TIME.exec(String(isoDateTime || ''));
  if (!match) return String(isoDateTime || '');
  const [, year, month, day, hours, minutes, seconds = '00'] = match;
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}

// Typed / picked text (24-hour with seconds, or 12-hour with AM / PM) -> API date-time. Returns null for an impossible date or time.
export function toApiDateTime(displayDateTime) {
  const match = DISPLAY_DATE_TIME.exec(String(displayDateTime || '').trim());
  if (!match) return null;
  const [, day, month, year, rawHours, minutes, seconds = '00', meridiem] = match;
  let hours = Number(rawHours);
  if (meridiem) {
    if (hours < 1 || hours > HOURS_ON_CLOCK) return null;
    hours = (hours % HOURS_ON_CLOCK) + (meridiem.toUpperCase() === 'PM' ? HOURS_ON_CLOCK : 0);
  }
  if (hours > LAST_HOUR || Number(minutes) > LAST_MINUTE_OR_SECOND || Number(seconds) > LAST_MINUTE_OR_SECOND) return null;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const isRealDate = date.getUTCFullYear() === Number(year) && date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day);
  return isRealDate ? `${year}-${month}-${day}T${pad(hours)}:${minutes}:${seconds}` : null;
}

// The add endpoints (Swagger: "seconds are dropped") take yyyy-MM-ddTHH:mm.
const API_DATE_TIME_MINUTES_LENGTH = 'yyyy-MM-ddTHH:mm'.length;
export function toApiDateTimeWithoutSeconds(displayDateTime) {
  const dateTime = toApiDateTime(displayDateTime);
  return dateTime ? dateTime.slice(0, API_DATE_TIME_MINUTES_LENGTH) : null;
}
