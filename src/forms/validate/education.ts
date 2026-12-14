import type { Profile } from '@/model/profile';
import type { Issue } from './types';

/**
 * Section III checks. Entries are addressed by id so issues follow an entry when it moves.
 * Years are already 4 digits (the field only stores complete years).
 */
export function validateEducation(p: Profile, now: Date = new Date()): Issue[] {
  const issues: Issue[] = [];
  const thisYear = String(now.getFullYear());
  const add = (id: string, field: string, code: Issue['code'], severity: Issue['severity']) =>
    issues.push({ path: `education.${id}.${field}`, severity, code });
  const filled = (s: string) => s.trim().length > 0;

  for (const e of p.education) {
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
    if (!filled(e.school)) add(e.id, 'school', 'schoolName', 'error');
    if (e.fromYear && e.fromYear > thisYear) add(e.id, 'fromYear', 'yearFuture', 'error');
    if (e.fromYear && e.toYear && e.toYear < e.fromYear) add(e.id, 'toYear', 'yearOrder', 'error');
    if (e.yearGraduated) {
      if (e.yearGraduated > thisYear) add(e.id, 'yearGraduated', 'yearFuture', 'error');
      else if (e.fromYear && e.yearGraduated < e.fromYear)
        add(e.id, 'yearGraduated', 'yearOrder', 'error');
    }
    if (filled(e.school) && !e.yearGraduated && !filled(e.highestLevelUnits))
      add(e.id, 'yearGraduated', 'educationOutcome', 'warning');
    if (e.yearGraduated && filled(e.highestLevelUnits))
      add(e.id, 'highestLevelUnits', 'educationBothOutcomes', 'warning');
  }
  return issues;
}
