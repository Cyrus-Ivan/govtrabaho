import { eligibilityStarted } from '@/forms/eligibility';
import { todayIso } from '@/lib/dates';
import type { Profile } from '@/model/profile';
import { filled, issueCollector } from './rules';
import type { Issue } from './types';

export type EligibilityIssueCode =
  'eligibilityName' | 'validUntilOrder' | 'licenseValidity' | 'validityLicense';

/** Section IV checks. Entries are addressed by id so issues follow an entry when it moves. */
export function validateEligibility(p: Profile, today: string = todayIso()): Issue[] {
  const { issues, error, warning } = issueCollector('eligibility');
  if (p.eligibility.na) return issues;

  for (const e of p.eligibility.items) {
    if (!eligibilityStarted(e)) continue;
    const at = (field: string) => `${e.id}.${field}`;
    if (!filled(e.name)) error(at('name'), 'eligibilityName');
    if (e.examDate && e.examDate > today) error(at('examDate'), 'dateFuture');
    if (e.examDate && e.validUntil && e.validUntil < e.examDate)
      error(at('validUntil'), 'validUntilOrder');
    if (filled(e.licenseNumber) && !e.validUntil) warning(at('validUntil'), 'licenseValidity');
    if (e.validUntil && !filled(e.licenseNumber)) warning(at('licenseNumber'), 'validityLicense');
  }
  return issues;
}
