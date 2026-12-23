import { LEARNING_ROWS_ON_PAGE, learningFirstRow, learningStarted } from '@/forms/learning';
import type { PdsVersionId } from '@/forms/versions';
import { NA, type RenderContext } from '../context';
import { placeEntry } from '../continuation';
import { on } from '../target';
import { formatHours } from './voluntary';

/**
 * Section VII on page 3 (C3): rows 18–38 in 2025/2026, 19–39 in 2017. Some title rows are
 * centred in the template and some are not merged (A–D, I–K); the ranges cover them either way
 * and the title is always left-aligned.
 */
export const LEARNING = {
  row: (version: PdsVersionId, i: number) => {
    const first = learningFirstRow(version);
    const r = first + i;
    return {
      title: on.C3(`A${r}:D${r}`, { h: 'left', styleFrom: `A${first}` }),
      from: on.C3(`E${r}`),
      to: on.C3(`F${r}`),
      hours: on.C3(`G${r}`),
      type: on.C3(`H${r}`),
      sponsor: on.C3(`I${r}:K${r}`, { styleFrom: `I${first}` }),
    };
  },
} as const;

/**
 * Entries fill the rows in their listed order (the user sorts them, most recent first); more go
 * to the continuation sheet (C10), noted for the user. "Not applicable" writes N/A across the
 * first row.
 */
export function renderLearning(ctx: RenderContext) {
  const { put, version } = ctx;
  const l = ctx.profile.learning;
  if (l.na) {
    for (const target of Object.values(LEARNING.row(version, 0))) put(target, NA);
    return;
  }
  const entries = l.items.filter(learningStarted);
  entries.forEach((e, i) => {
    const row = placeEntry((r) => LEARNING.row(version, r), i, LEARNING_ROWS_ON_PAGE, 'C10');
    put(row.title, e.title);
    put(row.from, ctx.date(e.from));
    put(row.to, ctx.date(e.to));
    put(row.hours, formatHours(e.hours));
    put(row.type, e.type);
    put(row.sponsor, e.sponsor);
  });
  if (entries.length > LEARNING_ROWS_ON_PAGE)
    ctx.note({
      code: 'learningOverflow',
      params: { count: entries.length, rows: LEARNING_ROWS_ON_PAGE },
      sheet: 'C3',
    });
}
