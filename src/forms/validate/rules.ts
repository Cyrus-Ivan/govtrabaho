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
