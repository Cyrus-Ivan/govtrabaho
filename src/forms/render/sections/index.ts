import type { RenderContext } from '../context';
import { renderEducation } from './education';
import { renderEligibility } from './eligibility';
import { renderFamily } from './family';
import { renderPersonal } from './personal';
import { renderWork } from './work';

/** Each section's renderer, in form order. */
export const SECTION_RENDERERS: Array<(ctx: RenderContext) => void> = [
  renderPersonal,
  renderFamily,
  renderEducation,
  renderEligibility,
  renderWork,
];
