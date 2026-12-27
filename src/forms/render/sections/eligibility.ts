import {
  ELIGIBILITY_FIRST_ROW,
  ELIGIBILITY_ROWS_ON_PAGE,
  eligibilityStarted,
} from '@/forms/eligibility';
import type { PdsVersionId } from '@/forms/versions';
import { NA, type RenderContext } from '../context';
import { placeEntry } from '../continuation';
import { on } from '../target';

/**
 * Section IV on page 2 (C2 rows 5–11). The 2025 form has a narrower place column (I only), so its
 * license number and validity sit one and two columns further left.
 */
export const ELIGIBILITY = {
  row: (version: PdsVersionId, i: number) => {
    const r = ELIGIBILITY_FIRST_ROW + i;
    const narrow = version === 'pds-2025';
    return {
      name: on.C2(`A${r}:E${r}`),
      rating: on.C2(`F${r}`),
      examDate: on.C2(`G${r}:H${r}`),
      examPlace: on.C2(narrow ? `I${r}` : `I${r}:K${r}`),
      licenseNumber: on.C2(narrow ? `J${r}` : `L${r}`),
      validUntil: on.C2(narrow ? `K${r}` : `M${r}`),
    };
  },
} as const;

/**
 * One row per eligibility. Not applicable prints N/A across the first row; blank optional cells
 * (rating, license, validity) print N/A once the entry exists. More than 7 go to sheet C7.
 */
export function renderEligibility(ctx: RenderContext) {
  const { put, putOrNa, version } = ctx;
  const el = ctx.profile.eligibility;

  if (el.na) {
    for (const target of Object.values(ELIGIBILITY.row(version, 0))) put(target, NA);
    return;
  }
  const entries = el.items.filter(eligibilityStarted);
  entries.forEach((e, i) => {
    const row = placeEntry((r) => ELIGIBILITY.row(version, r), i, ELIGIBILITY_ROWS_ON_PAGE, 'C7');
    put(row.name, e.name);
    putOrNa(row.rating, e.rating, true);
    put(row.examDate, ctx.date(e.examDate));
    put(row.examPlace, e.examPlace);
    putOrNa(row.licenseNumber, e.licenseNumber, true);
    putOrNa(row.validUntil, ctx.date(e.validUntil), true);
  });
  if (entries.length > ELIGIBILITY_ROWS_ON_PAGE)
    ctx.note({
      code: 'eligibilityOverflow',
      params: { count: entries.length, rows: ELIGIBILITY_ROWS_ON_PAGE },
      sheet: 'C2',
    });
}
