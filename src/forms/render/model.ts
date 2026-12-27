import type { Layout } from '@/forms/layouts/types';
import type { Profile } from '@/model/profile';
import { createContext, type RenderNote, type RenderOptions, type RenderPage } from './context';
import { fitValues, type Attachment } from './fit';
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
 * ticked boxes for one form version. Each section renders itself (`./sections`). The preview, print,
 * PDF and Excel writers all use this model.
 */
export interface RenderModel {
  pages: RenderPage[];
  notes: RenderNote[];
  /** Answers cut on the form, for the attached sheet (see `buildPds`). */
  attachments: Attachment[];
}

export function toRenderModel(
  profile: Profile,
  layout: Layout,
  options: RenderOptions = {},
): RenderModel {
  const { ctx, pages, notes, lostNotes } = createContext(profile, layout, options);
  for (const [name, render] of SECTION_RENDERERS) {
    ctx.section(name);
    render(ctx);
  }
  const attachments = fitValues(layout, pages);
  for (const a of attachments)
    ctx.note({ code: 'answerAttached', params: { n: a.n, item: a.item }, sheet: a.sheet });
  notes.push(...lostNotes());
  return { pages, notes, attachments };
}
