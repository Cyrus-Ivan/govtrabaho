import type { Profile } from '@/model/profile';
import { stepProgress } from '@/features/wizard/progress';
import { STEP_IDS, type StepId } from '@/features/wizard/steps';

/** Sections printed on the PDS itself (the WES and the review screen are not). */
export const PDS_STEPS = STEP_IDS.slice(0, STEP_IDS.indexOf('signature') + 1);

/**
 * PDS sections that still have empty items, in form order. Printing and exporting stay allowed;
 * this only drives the warnings in the preview.
 */
export function incompleteSteps(profile: Profile): StepId[] {
  return PDS_STEPS.filter((step) => (stepProgress(profile, step) ?? 1) < 1);
}
