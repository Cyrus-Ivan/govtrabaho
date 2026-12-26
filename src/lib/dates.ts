/**
 * Dates are stored as ISO calendar dates (YYYY-MM-DD) and shown in the selected form version's
 * numeric format: dd/mm/yyyy (2025, 2026) or mm/dd/yyyy (2017).
 */
export type DateFormat = 'dd/mm/yyyy' | 'mm/dd/yyyy';

export function isRealDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1000 || year > 9999 || month < 1 || month > 12 || day < 1) return false;
  return day <= new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** "2026-12-14" → "14/12/2026" (or "12/14/2026"). Returns '' for empty or malformed input. */
export function formatDate(iso: string, format: DateFormat): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return '';
  const [, y, mo, d] = m;
  return format === 'dd/mm/yyyy' ? `${d}/${mo}/${y}` : `${mo}/${d}/${y}`;
}

/**
 * Parse a typed date in the given format. Accepts "/", "-", "." or spaces as separators and
 * one-digit day/month. Returns the ISO date, '' for empty input, or null if it is not a real date.
 */
export function parseDate(text: string, format: DateFormat): string | null {
  const trimmed = text.trim();
  if (!trimmed) return '';
  const m = /^(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](\d{4})$/.exec(trimmed);
  if (!m) return null;
  const a = Number(m[1]);
  const b = Number(m[2]);
  const year = Number(m[3]);
  const [day, month] = format === 'dd/mm/yyyy' ? [a, b] : [b, a];
  if (!isRealDate(year, month, day)) return null;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Typing helper: inserts slashes as digits are typed ("1412" → "14/12/"). Leaves the text alone
 * when the user deletes characters or types their own separators.
 */
export function autoSlash(next: string, previous: string): string {
  if (next.length < previous.length) return next;
  if (/[^\d/]/.test(next)) return next;
  const digits = next.replace(/\D/g, '').slice(0, 8);
  if (next.includes('/') && !/^\d{2}\/(\d{2}\/?)?\d*$/.test(next)) return next;
  let out = digits.slice(0, 2);
  if (digits.length >= 2) out += '/' + digits.slice(2, 4);
  if (digits.length >= 4) out += '/' + digits.slice(4);
  return out;
}

/** Today's date (local time) as ISO. */
export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Whole years from one ISO date to a later one (an age). */
export function yearsBetween(from: string, to: string): number {
  const years = Number(to.slice(0, 4)) - Number(from.slice(0, 4));
  return to.slice(5) < from.slice(5) ? years - 1 : years;
}
