import {
  OTHER_LISTS,
  OTHER_ROWS_ON_PAGE,
  otherFirstRow,
  otherItems,
  type OtherList,
} from '@/forms/other';
import type { PdsVersionId } from '@/forms/versions';
import { filled } from '@/forms/validate/rules';
import { NA, type RenderContext } from '../context';
import { placeEntry } from '../continuation';
import { on, type Target } from '../target';

/** Section VIII on page 3 (C3): rows 42–48 in 2025/2026, 43–49 in 2017. */
export const OTHER = {
  cell: (version: PdsVersionId, list: OtherList, i: number): Target => {
    const r = otherFirstRow(version) + i;
    const cols: Record<OtherList, string> = {
      skills: `A${r}:B${r}`,
      distinctions: `C${r}:H${r}`,
      memberships: `I${r}:K${r}`,
    };
    return on.C3(cols[list]);
  },
} as const;

/**
 * Each list fills its column in order; an empty list prints N/A in its first row once any of
 * the three has an entry or is marked not applicable. More than 7 in a column are noted as going to the continuation sheet
 * (C11).
 */
export function renderOther(ctx: RenderContext) {
  const { put, version } = ctx;
  const lists = Object.fromEntries(
    OTHER_LISTS.map((list) => [list, otherItems(ctx.profile, list)]),
  ) as Record<OtherList, string[]>;
  // With nothing in any list, blank means "not reached yet" until something after it is answered.
  const { other, questions, references } = ctx.profile;
  const passed =
    Object.values(questions).some((q) => q && q.answer !== null) ||
    references.some((r) => filled(r.name));
  const started = passed || OTHER_LISTS.some((list) => other.na[list] || lists[list].length > 0);
  for (const list of OTHER_LISTS) {
    const items = lists[list];
    if (items.length === 0) {
      if (started) put(OTHER.cell(version, list, 0), NA);
      continue;
    }
    items.forEach((text, i) => {
      const { cell } = placeEntry(
        (r) => ({ cell: OTHER.cell(version, list, r) }),
        i,
        OTHER_ROWS_ON_PAGE,
        'C11',
      );
      put(cell, text);
    });
    if (items.length > OTHER_ROWS_ON_PAGE)
      ctx.note({
        code: 'otherOverflow',
        params: { count: items.length, rows: OTHER_ROWS_ON_PAGE },
        labels: { list: `other.${list}` },
        sheet: 'C3',
      });
  }
}
