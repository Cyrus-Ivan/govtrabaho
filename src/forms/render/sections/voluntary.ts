import { VOLUNTARY_FIRST_ROW, VOLUNTARY_ROWS_ON_PAGE, voluntaryStarted } from '@/forms/voluntary';
import { NA, type RenderContext } from '../context';
import { placeEntry } from '../continuation';
import { on } from '../target';

/** Section VI on page 3 (C3 rows 6–12), the same cells in all versions. */
export const VOLUNTARY = {
  row: (i: number) => {
    const r = VOLUNTARY_FIRST_ROW + i;
    return {
      organization: on.C3(`A${r}:D${r}`),
      from: on.C3(`E${r}`),
      to: on.C3(`F${r}`),
      hours: on.C3(`G${r}`),
      position: on.C3(`H${r}:K${r}`),
    };
  },
} as const;

/** Hours as typed (whole or decimal); null stays blank. */
export const formatHours = (hours: number | null) => (hours === null ? '' : String(hours));

/**
 * Entries fill rows 6–12 in their listed order; more go to the continuation sheet (C9), noted
 * for the user. "Not applicable" writes N/A across the first row.
 */
export function renderVoluntary(ctx: RenderContext) {
  const { put } = ctx;
  const v = ctx.profile.voluntary;
  if (v.na) {
    for (const target of Object.values(VOLUNTARY.row(0))) put(target, NA);
    return;
  }
  const entries = v.items.filter(voluntaryStarted);
  entries.forEach((e, i) => {
    const row = placeEntry(VOLUNTARY.row, i, VOLUNTARY_ROWS_ON_PAGE, 'C9');
    put(row.organization, e.organization);
    put(row.from, ctx.date(e.from));
    put(row.to, ctx.date(e.to));
    put(row.hours, formatHours(e.hours));
    put(row.position, e.position);
  });
  if (entries.length > VOLUNTARY_ROWS_ON_PAGE)
    ctx.note({
      code: 'voluntaryOverflow',
      params: { count: entries.length, rows: VOLUNTARY_ROWS_ON_PAGE },
      sheet: 'C3',
    });
}
