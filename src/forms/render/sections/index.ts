import type { RenderContext } from '../context';
import { renderEducation } from './education';
import { renderEligibility } from './eligibility';
import { renderFamily } from './family';
import { renderLearning } from './learning';
import { renderOther } from './other';
import { renderPersonal } from './personal';
import { renderWork } from './work';
import { renderVoluntary } from './voluntary';
import { renderQuestions } from './questions';
import { renderReferences } from './references';
import { renderSignature } from './signature';
import { renderContinuationTitles } from './continuationTitle';

/** Each section's renderer, in form order. */
export const SECTION_RENDERERS: Array<(ctx: RenderContext) => void> = [
  renderPersonal,
  renderFamily,
  renderEducation,
  renderEligibility,
  renderWork,
  renderVoluntary,
  renderLearning,
  renderOther,
  renderQuestions,
  renderReferences,
  renderSignature,
  renderContinuationTitles,
];
