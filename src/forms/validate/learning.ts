import { learningStarted } from '@/forms/learning';
import { todayIso } from '@/lib/dates';
import type { Profile } from '@/model/profile';
import { abbreviationWarnings } from './abbreviations';
import { dateRangeIssues, filled, hoursIssues, isOutOfOrder, issueCollector } from './rules';
import type { Issue } from './types';

export type LearningIssueCode = 'learningTitle' | 'learningOrder';

/** Section VII checks. Entries are addressed by id so issues follow an entry when it moves. */
export function validateLearning(p: Profile, today: string = todayIso()): Issue[] {
  const { issues, error, warning } = issueCollector('learning');
  if (p.learning.na) return issues;

  for (const e of p.learning.items) {
    if (!learningStarted(e)) continue;
    const at = (field: string) => `${e.id}.${field}`;
    if (!filled(e.title)) error(at('title'), 'learningTitle');
    dateRangeIssues(e, today, at, error);
    hoursIssues(e.hours, at('hours'), error);
    abbreviationWarnings(e.title, at('title'), warning);
    abbreviationWarnings(e.sponsor, at('sponsor'), warning);
  }
  if (isOutOfOrder(p.learning.items.filter(learningStarted))) warning('order', 'learningOrder');
  return issues;
}
