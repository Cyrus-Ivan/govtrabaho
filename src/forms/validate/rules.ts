import type { Issue, IssueCode } from './types';

/** Shared building blocks for section validators (plan §5.7 layers 1–2). */

/** True when a text value has something other than spaces. */
export const filled = (s: string | null | undefined): s is string => !!s && s.trim().length > 0;

/** The value with spaces and dashes removed ("1234-5678 9" → "123456789"). */
export const digitsOnly = (s: string) => s.replace(/[\s-]/g, '');

/** The guide's answer for items that do not apply, however it was typed. */
export const isNA = (s: string) => /^(n[./\s]{0,2}a\.?|not applicable)$/i.test(s.trim());

/** Several numbers in one field: "8123 4567 / 0917 123 4567", "… or …". */
const everyNumber = (s: string, test: (one: string) => boolean) => {
  const parts = s
    .split(/\s*(?:[/,;]|\band\b|\bor\b)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 && parts.every(test);
};

/** Landline or other phone numbers: digits, spaces, (), +, -, and an extension ("loc. 123"). */
export const isTelephone = (s: string) =>
  everyNumber(s, (one) =>
    /^[\d\s()+.-]{7,20}(\s*(ext|extension|loc|local|x|#)\.?\s*\d{1,6})?$/i.test(one),
  );

/**
 * Mobile numbers: 09XXXXXXXXX or +639XXXXXXXXX, or another country's with its code (applicants
 * abroad).
 */
export const isMobile = (s: string) =>
  everyNumber(s, (one) =>
    /^(09\d{9}|\+639\d{9}|\+(?!63)[1-9]\d{7,14})$/.test(one.replace(/[\s().-]/g, '')),
  );

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/** Collects issues for one section; paths are prefixed with the section key. */
export function issueCollector(section: string) {
  const issues: Issue[] = [];
  const add =
    (severity: Issue['severity']) =>
    (path: string, code: IssueCode, params?: Record<string, string>) =>
      issues.push({ path: `${section}.${path}`, severity, code, ...(params ? { params } : {}) });
  return { issues, error: add('error'), warning: add('warning') };
}

/** Nobody applying today has a date before this; an earlier one is a typing slip ("1026"). */
const EARLIEST = '1900-01-01';

/** A date in the past: neither in the future nor impossibly long ago. */
export function pastDateIssues(
  iso: string,
  today: string,
  path: string,
  error: (path: string, code: IssueCode) => void,
) {
  if (iso && iso > today) error(path, 'dateFuture');
  else if (iso && iso < EARLIEST) error(path, 'dateTooOld');
}

/**
 * Whether a list the form wants newest first has an entry above a clearly later one: later at both
 * its start and its end, so jobs or trainings that overlap can stay in either order.
 */
export function isOutOfOrder(items: Array<{ from: string; to: string; present?: boolean }>) {
  const end = (e: { from: string; to: string; present?: boolean }) =>
    e.present ? '9999-12-31' : e.to || e.from;
  return items.some((later, i) => {
    const above = items[i - 1];
    return !!above?.from && !!later.from && later.from > above.from && end(later) >= end(above);
  });
}

/**
 * Inclusive dates ("from"/"to", ISO or '') of a list entry: neither in the future, and "to" not
 * before "from". `at` turns a field name into the entry's issue path.
 */
export function dateRangeIssues(
  e: { from: string; to: string },
  today: string,
  at: (field: string) => string,
  error: (path: string, code: IssueCode) => void,
) {
  pastDateIssues(e.from, today, at('from'), error);
  if (e.to && e.to > today) error(at('to'), 'dateFuture');
  else if (e.from && e.to && e.to < e.from) error(at('to'), 'dateOrder');
}

/** Number of hours, when given, must be more than zero. */
export function hoursIssues(
  hours: number | null,
  path: string,
  error: (path: string, code: IssueCode) => void,
) {
  if (hours !== null && !(hours > 0)) error(path, 'hoursPositive');
}
