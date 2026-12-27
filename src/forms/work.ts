import type { PdsVersionId } from '@/forms/versions';
import type { WorkEntry } from '@/model/profile';

export type { WorkEntry };

/** Rows for work experience on page 2 (C2 rows 18–45) in every version; more go to sheet C8. */
export const WORK_FIRST_ROW = 18;
export const WORK_ROWS_ON_PAGE = 28;

/** Kinds of appointment named in the 2026 guide (the user can still type another). */
export const APPOINTMENT_STATUSES: readonly string[] = [
  'Permanent',
  'Temporary',
  'Casual',
  'Contractual',
  'Coterminous',
  'Job Order',
  'Contract of Service',
];

/** Salary/job/pay grade and step increment, "00-0" (e.g. 24-2). */
export const SALARY_GRADE_STEP = /^\d{2}-\d$/;

/** The 2025 form has no monthly salary and salary grade columns (the data is kept). */
export const hasSalaryColumns = (version: PdsVersionId) => version !== 'pds-2025';

export function emptyWork(id: string): WorkEntry {
  return {
    id,
    from: '',
    to: '',
    present: false,
    positionTitle: '',
    agency: '',
    monthlySalary: null,
    salaryGradeStep: '',
    appointmentStatus: '',
    governmentService: null,
  };
}

/** True once anything has been typed or chosen in the entry. */
export function workStarted(w: WorkEntry): boolean {
  return (
    w.present ||
    w.monthlySalary !== null ||
    w.governmentService !== null ||
    [w.from, w.to, w.positionTitle, w.agency, w.salaryGradeStep, w.appointmentStatus].some(
      (v) => v.trim().length > 0,
    )
  );
}

/**
 * Newest first, as the guide asks: the current job, then by end date (or start date when there is
 * no end date), latest first. Entries without dates keep their order at the end.
 */
export function sortWorkByDate(items: WorkEntry[]): WorkEntry[] {
  const key = (w: WorkEntry) => (w.present ? '9999-12-31' : w.to || w.from);
  return items
    .map((w, i) => ({ w, i }))
    .sort((a, b) => {
      const x = key(a.w);
      const y = key(b.w);
      if (!x || !y) return (x ? 0 : 1) - (y ? 0 : 1) || a.i - b.i;
      if (x !== y) return x < y ? 1 : -1;
      if (a.w.from !== b.w.from) return a.w.from < b.w.from ? 1 : -1;
      return a.i - b.i;
    })
    .map(({ w }) => w);
}
