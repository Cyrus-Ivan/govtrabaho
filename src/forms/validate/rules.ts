import type { Issue, IssueCode } from './types';

/** Shared building blocks for section validators (plan §5.7 layers 1–2). */

/** True when a text value has something other than spaces. */
export const filled = (s: string | null | undefined): s is string => !!s && s.trim().length > 0;

/** The value with spaces and dashes removed ("1234-5678 9" → "123456789"). */
export const digitsOnly = (s: string) => s.replace(/[\s-]/g, '');

/** Landline or other phone number: digits, spaces, (), +, - (7–20 characters). */
export const isTelephone = (s: string) => /^[\d\s()+-]{7,20}$/.test(s.trim());

/** Philippine mobile number: 09XXXXXXXXX or +639XXXXXXXXX. */
export const isPhMobile = (s: string) => /^(09\d{9}|\+639\d{9})$/.test(digitsOnly(s));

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
  if (e.from && e.from > today) error(at('from'), 'dateFuture');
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
