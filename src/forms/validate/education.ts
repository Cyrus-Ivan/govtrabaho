import type { Profile } from '@/model/profile';
import { abbreviationWarnings } from './abbreviations';
import { filled, issueCollector } from './rules';
import type { Issue } from './types';

export type EducationIssueCode = 'schoolName' | 'educationOutcome' | 'educationBothOutcomes';

/**
 * Section III checks. Entries are addressed by id so issues follow an entry when it moves.
 * Years are already 4 digits (the field only stores complete years).
 */
export function validateEducation(p: Profile, now: Date = new Date()): Issue[] {
  const { issues, error, warning } = issueCollector('education');
  const thisYear = String(now.getFullYear());

  for (const e of p.education) {
    const at = (field: string) => `${e.id}.${field}`;
    const started = [
      e.school,
      e.degree,
      e.fromYear,
      e.toYear,
      e.yearGraduated,
      e.highestLevelUnits,
      e.honors,
    ].some(filled);
    if (!started) continue;
    if (!filled(e.school)) error(at('school'), 'schoolName');
    if (e.fromYear && e.fromYear > thisYear) error(at('fromYear'), 'yearFuture');
    if (e.fromYear && e.toYear && e.toYear < e.fromYear) error(at('toYear'), 'yearOrder');
    if (e.yearGraduated) {
      if (e.yearGraduated > thisYear) error(at('yearGraduated'), 'yearFuture');
      else if (e.fromYear && e.yearGraduated < e.fromYear) error(at('yearGraduated'), 'yearOrder');
    }
    if (filled(e.school) && !e.yearGraduated && !filled(e.highestLevelUnits))
      warning(at('yearGraduated'), 'educationOutcome');
    if (e.yearGraduated && filled(e.highestLevelUnits))
      warning(at('highestLevelUnits'), 'educationBothOutcomes');
    abbreviationWarnings(e.school, at('school'), warning);
  }
  return issues;
}
