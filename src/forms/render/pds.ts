import type { Layout } from '@/forms/layouts/types';
import type { Profile } from '@/model/profile';
import { attachedPages } from './attached';
import { expandLayout } from './continuation';
import { toRenderModel, type RenderModel } from './model';

/** The whole PDS: the official pages, continuation sheets, and attached sheets for cut answers. */
export function buildPds(
  profile: Profile,
  official: Layout,
): { layout: Layout; model: RenderModel } {
  const layout = expandLayout(profile, official);
  const model = toRenderModel(profile, layout);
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
