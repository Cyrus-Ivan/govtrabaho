import type { PdsVersionId } from '@/forms/versions';
import { WORK_FIRST_ROW, WORK_ROWS_ON_PAGE, workStarted } from '@/forms/work';
import { formatAmount } from '@/lib/numbers';
import { NA, type RenderContext } from '../context';
import { placeEntry } from '../continuation';
import { on, type Target } from '../target';

interface WorkRow {
  from: Target;
  to: Target;
  positionTitle: Target;
  agency: Target;
  /** Not on the 2025 form. */
  monthlySalary?: Target;
  salaryGradeStep?: Target;
  appointmentStatus: Target;
  governmentService: Target;
}

/**
 * Section V on page 2 (C2 rows 18–45). The 2025 form has no monthly salary and salary grade
 * columns, so its status and government service sit in J and K instead of L and M.
 */
export const WORK = {
  row: (version: PdsVersionId, i: number): WorkRow => {
    const r = WORK_FIRST_ROW + i;
    const common = {
      from: on.C2(`A${r}:B${r}`),
      to: on.C2(`C${r}`),
      positionTitle: on.C2(`D${r}:F${r}`),
      agency: on.C2(`G${r}:I${r}`),
    };
    if (version === 'pds-2025')
      return { ...common, appointmentStatus: on.C2(`J${r}`), governmentService: on.C2(`K${r}`) };
    return {
      ...common,
      monthlySalary: on.C2(`J${r}`),
      salaryGradeStep: on.C2(`K${r}`),
      appointmentStatus: on.C2(`L${r}`),
      governmentService: on.C2(`M${r}`),
    };
  },
} as const;

/**
 * One row per job, in the user's order. "PRESENT" for the current job, salary in figures with
 * 2 decimals, Y/N for government service, N/A for a blank salary grade. Not applicable prints N/A
 * across the first row. More than 28 go to sheet C8.
 */
export function renderWork(ctx: RenderContext) {
  const { put, putOrNa, version } = ctx;
  const work = ctx.profile.work;

  if (work.na) {
    for (const target of Object.values(WORK.row(version, 0))) put(target, NA);
    return;
  }
  const entries = work.items.filter(workStarted);
  entries.forEach((w, i) => {
    const row = placeEntry((r) => WORK.row(version, r), i, WORK_ROWS_ON_PAGE, 'C8');
    put(row.from, ctx.date(w.from));
    put(row.to, w.present ? 'PRESENT' : ctx.date(w.to));
    put(row.positionTitle, w.positionTitle);
    put(row.agency, w.agency);
    if (row.monthlySalary && w.monthlySalary !== null)
      put(row.monthlySalary, formatAmount(w.monthlySalary));
    if (row.salaryGradeStep) putOrNa(row.salaryGradeStep, w.salaryGradeStep, true);
    put(row.appointmentStatus, w.appointmentStatus);
    if (w.governmentService !== null) put(row.governmentService, w.governmentService ? 'Y' : 'N');
  });
  if (entries.length > WORK_ROWS_ON_PAGE)
    ctx.note({
      code: 'workOverflow',
      params: { count: entries.length, rows: WORK_ROWS_ON_PAGE },
      sheet: 'C2',
    });
}
