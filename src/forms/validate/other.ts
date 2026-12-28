import { OTHER_LISTS } from '@/forms/other';
import type { Profile } from '@/model/profile';
import { abbreviationWarnings } from './abbreviations';
import { filled, issueCollector } from './rules';
import type { Issue } from './types';

export type OtherIssueCode = 'otherDuplicate';

/**
 * Section VIII checks. The lists store plain strings, so items are addressed by position
 * (`skills.0`). Recognitions and memberships must be written in full.
 */
export function validateOther(p: Profile): Issue[] {
  const { issues, warning } = issueCollector('other');
  for (const list of OTHER_LISTS) {
    if (p.other.na[list]) continue;
    const seen = new Set<string>();
    p.other[list].forEach((text, i) => {
      if (!filled(text)) return;
      const key = text.trim().toLowerCase();
      if (seen.has(key)) warning(`${list}.${i}`, 'otherDuplicate');
      seen.add(key);
      if (list !== 'skills') abbreviationWarnings(text, `${list}.${i}`, warning);
    });
  }
  return issues;
}
