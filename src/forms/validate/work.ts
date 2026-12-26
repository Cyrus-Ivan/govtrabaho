import { SALARY_GRADE_STEP, hasSalaryColumns, workStarted } from '@/forms/work';
import { todayIso } from '@/lib/dates';
import type { Profile } from '@/model/profile';
import { abbreviationWarnings } from './abbreviations';
import { filled, isNA, isOutOfOrder, issueCollector, pastDateIssues } from './rules';
import type { Issue } from './types';

export type WorkIssueCode =
  | 'workFrom'
  | 'workTo'
  | 'workDateOrder'
  | 'workBeforeBirth'
  | 'workOrder'
  | 'positionTitle'
  | 'workAgency'
  | 'salaryPositive'
  | 'salaryGradeFormat';

/**
 * Section V checks. Entries are addressed by id so issues follow an entry when it moves. The end
 * date is ignored while "currently working here" is ticked; salary columns are only checked for
 * versions that print them.
 */
export function validateWork(p: Profile, today: string = todayIso()): Issue[] {
  const { issues, error, warning } = issueCollector('work');
  if (p.work.na) return issues;
  const salaryColumns = hasSalaryColumns(p.meta.pdsVersion);

  for (const w of p.work.items) {
    if (!workStarted(w)) continue;
    const at = (field: string) => `${w.id}.${field}`;
    const to = w.present ? '' : w.to;

    if (!w.from) error(at('from'), 'workFrom');
    else pastDateIssues(w.from, today, at('from'), error);
    if (w.from && p.personal.birthDate && w.from <= p.personal.birthDate)
      warning(at('from'), 'workBeforeBirth');
    if (!w.present && !w.to) warning(at('to'), 'workTo');
    if (to && to > today) error(at('to'), 'dateFuture');
    else if (to && w.from && to < w.from) error(at('to'), 'workDateOrder');

    if (!filled(w.positionTitle)) error(at('positionTitle'), 'positionTitle');
    if (!filled(w.agency)) error(at('agency'), 'workAgency');
    abbreviationWarnings(w.agency, at('agency'), warning);

    if (salaryColumns) {
      if (w.monthlySalary !== null && w.monthlySalary <= 0)
        error(at('monthlySalary'), 'salaryPositive');
      const grade = w.salaryGradeStep;
      if (filled(grade) && !isNA(grade) && !SALARY_GRADE_STEP.test(grade.trim()))
        error(at('salaryGradeStep'), 'salaryGradeFormat');
    }
  }
  if (isOutOfOrder(p.work.items.filter(workStarted))) warning('order', 'workOrder');
  return issues;
}
