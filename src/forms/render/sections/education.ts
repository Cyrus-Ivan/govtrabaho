import { EDUCATION_LEVELS, EDUCATION_ROW, entriesOf } from '@/forms/education';
import { filled } from '@/forms/validate/rules';
import { NA, type RenderContext } from '../context';
import { continuationSheet, onSheet } from '../continuation';
import { on } from '../target';

/** Section III: one row per level on page 1 (C1 rows 54–58), the same in all versions. */
export const EDUCATION = {
  row: (row: number) => ({
    school: on.C1(`D${row}:F${row}`),
    degree: on.C1(`G${row}:I${row}`),
    fromYear: on.C1(`J${row}`),
    toYear: on.C1(`K${row}`),
    highestLevelUnits: on.C1(`L${row}`),
    yearGraduated: on.C1(`M${row}`),
    honors: on.C1(`N${row}`),
  }),
} as const;

/**
 * Empty levels print N/A once any school is entered; extra schools for a level go to the
 * continuation sheet (C6), noted for the user.
 */
export function renderEducation(ctx: RenderContext) {
  const { put, putOrNa } = ctx;
  const all = ctx.profile.education;
  const started = all.some((e) => filled(e.school));
  for (const level of EDUCATION_LEVELS) {
    const entries = entriesOf(all, level).filter((e) => filled(e.school));
    const levelRow = EDUCATION.row(EDUCATION_ROW[level]);
    if (entries.length === 0) {
      if (started) for (const target of Object.values(levelRow)) put(target, NA);
      continue;
    }
    // The first school of a level goes on page 1; each further one on its own continuation sheet.
    entries.forEach((e, i) => {
      const row = i === 0 ? levelRow : onSheet(levelRow, continuationSheet('C6', i));
      put(row.school, e.school);
      putOrNa(row.degree, e.degree, true);
      put(row.fromYear, e.fromYear);
      put(row.toYear, e.toYear);
      // Graduates give the year; others give the highest level or units. Once one is given the
      // other cell is N/A; with neither, both stay blank so the gap shows.
      const outcome = filled(e.yearGraduated) || filled(e.highestLevelUnits);
      putOrNa(row.highestLevelUnits, e.highestLevelUnits, outcome);
      putOrNa(row.yearGraduated, e.yearGraduated, outcome);
      putOrNa(row.honors, e.honors, true);
    });
    if (entries.length > 1)
      ctx.note({
        code: 'educationOverflow',
        params: { count: entries.length },
        labels: { level: `education.level_${level}` },
      });
  }
}
