import { applicantName } from '@/forms/wes';
import type { RenderContext } from '../context';
import { TITLE_ROW } from '../continuation';

/** Loose sheets must still say whose they are: the applicant's name on every continuation sheet. */
export function renderContinuationTitles(ctx: RenderContext) {
  const name = applicantName(ctx.profile);
  for (const page of ctx.layout.pages) {
    if (!page.continuationOf) continue;
    const first = page.columns[0]!.name;
    const last = page.columns[page.columns.length - 1]!.name;
    ctx.put(
      { sheet: page.sheet, ref: `${first}${TITLE_ROW}:${last}${TITLE_ROW}`, h: 'right' },
      name,
    );
  }
}
