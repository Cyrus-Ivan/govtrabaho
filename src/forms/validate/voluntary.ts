import { voluntaryStarted } from '@/forms/voluntary';
import { todayIso } from '@/lib/dates';
import type { Profile } from '@/model/profile';
import { abbreviationWarnings } from './abbreviations';
import { dateRangeIssues, filled, hoursIssues, issueCollector } from './rules';
import type { Issue } from './types';

export type VoluntaryIssueCode = 'voluntaryOrganization';

/** Section VI checks. Entries are addressed by id so issues follow an entry when it moves. */
export function validateVoluntary(p: Profile, today: string = todayIso()): Issue[] {
  const { issues, error, warning } = issueCollector('voluntary');
  if (p.voluntary.na) return issues;

  for (const e of p.voluntary.items) {
    if (!voluntaryStarted(e)) continue;
    const at = (field: string) => `${e.id}.${field}`;
    if (!filled(e.organization)) error(at('organization'), 'voluntaryOrganization');
    dateRangeIssues(e, today, at, error);
    hoursIssues(e.hours, at('hours'), error);
    abbreviationWarnings(e.organization, at('organization'), warning);
  }
  return issues;
}
