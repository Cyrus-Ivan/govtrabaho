import type { Profile } from '@/model/profile';
import { validateEducation } from './education';
import { validateEligibility } from './eligibility';
import { validateFamily } from './family';
import { validateLearning } from './learning';
import { validateOther } from './other';
import { validatePersonal } from './personal';
import { validateWork } from './work';
import { validateVoluntary } from './voluntary';
import { validateQuestions } from './questions';
import { validateReferences } from './references';
import { validateWes } from './wes';
import type { Issue } from './types';

export type { Issue, IssueCode } from './types';

/** Every section's validator, in form order (for the Review screen and tests). */
export const VALIDATORS: Array<(p: Profile) => Issue[]> = [
  validatePersonal,
  validateFamily,
  validateEducation,
  validateEligibility,
  validateWork,
  validateVoluntary,
  validateLearning,
  validateOther,
  validateQuestions,
  validateReferences,
  validateWes,
];

/** All issues in the profile, in form order. */
export function validateAll(p: Profile): Issue[] {
  return VALIDATORS.flatMap((validate) => validate(p));
}
