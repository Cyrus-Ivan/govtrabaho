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

/** Each section's renderer and its name on the form, in form order. */
export const SECTION_RENDERERS: Array<[name: string, render: (ctx: RenderContext) => void]> = [
  ['I. Personal Information', renderPersonal],
  ['II. Family Background', renderFamily],
  ['III. Educational Background', renderEducation],
  ['IV. Civil Service Eligibility', renderEligibility],
  ['V. Work Experience', renderWork],
  ['VI. Voluntary Work', renderVoluntary],
  ['VII. Learning and Development', renderLearning],
  ['VIII. Other Information', renderOther],
  ['Questions 34–40', renderQuestions],
  ['41–42. References and declaration', renderReferences],
  ['Signature', renderSignature],
  ['Continuation sheet', renderContinuationTitles],
];
