import type { Layout } from '@/forms/layouts/types';
import type { Profile } from '@/model/profile';
import { createContext, type RenderNote, type RenderOptions, type RenderPage } from './context';
import { SECTION_RENDERERS } from './sections';

export {
  NA,
  rangeRect,
  type RenderImage,
  type RenderNote,
  type RenderOptions,
  type RenderPage,
  type RenderValue,
} from './context';

/**
 * What to print where (plan §5.3 `toRenderModel`): the profile turned into positioned text and
 * ticked boxes for one form version. Each section renders itself (`./sections`). The preview
 * draws it today; the PDF, Excel, and Word writers will use the same model.
 */
export interface RenderModel {
  pages: RenderPage[];
  notes: RenderNote[];
}

export function toRenderModel(
  profile: Profile,
  layout: Layout,
  options: RenderOptions = {},
): RenderModel {
  const { ctx, pages, notes } = createContext(profile, layout, options);
  for (const render of SECTION_RENDERERS) render(ctx);
  return { pages, notes };
}
