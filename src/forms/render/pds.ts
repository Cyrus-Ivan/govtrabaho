import type { Layout, LayoutCell } from '@/forms/layouts/types';
import type { Profile } from '@/model/profile';
import { attachedPages } from './attached';
import { expandLayout } from './continuation';
import { toRenderModel, type RenderModel } from './model';

const SIGNATURE_HINT = /wet signature/i;

/** The "(wet signature/e-signature/…)" hint is left out where an e-signature takes its place. */
function withoutSignatureHints(layout: Layout, model: RenderModel): Layout {
  return {
    ...layout,
    pages: layout.pages.map((page, i) => {
      const signed = new Set(model.pages[i]!.images.map((img) => img.ref.split(':')[0]));
      const hidden = (c: LayoutCell) => signed.has(c.ref) && SIGNATURE_HINT.test(c.text ?? '');
      if (!page.cells.some(hidden)) return page;
      return {
        ...page,
        cells: page.cells.map((c) => (hidden(c) ? { ...c, text: undefined, runs: undefined } : c)),
      };
    }),
  };
}

/** The whole PDS: the official pages, continuation sheets, and attached sheets for cut answers. */
export function buildPds(
  profile: Profile,
  official: Layout,
): { layout: Layout; model: RenderModel } {
  const expanded = expandLayout(profile, official);
  const model = toRenderModel(profile, expanded, { uppercase: profile.meta.uppercase });
  const layout = withoutSignatureHints(expanded, model);
  if (model.attachments.length === 0) return { layout, model };
  const extra = attachedPages(profile, model.attachments, layout.fonts.length);
  return {
    layout: {
      ...layout,
      fonts: [...layout.fonts, ...extra.fonts],
      pages: [...layout.pages, ...extra.pages],
    },
    model: { ...model, pages: [...model.pages, ...extra.renders] },
  };
}
