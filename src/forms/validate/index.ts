import type { Profile } from '@/model/profile';
import { validateEducation } from './education';
import { validateEligibility } from './eligibility';
import { validateFamily } from './family';
import { validatePersonal } from './personal';
import type { Issue } from './types';

export type { Issue, IssueCode } from './types';

/** Every section's validator, in form order (for the Review screen and tests). */
export const VALIDATORS: Array<(p: Profile) => Issue[]> = [
  validatePersonal,
  validateFamily,
  validateEducation,
  validateEligibility,
];

/** All issues in the profile, in form order. */
export function validateAll(p: Profile): Issue[] {
  return VALIDATORS.flatMap((validate) => validate(p));
}
