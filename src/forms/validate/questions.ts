import { FOLLOW_UP, QUESTION_IDS, q34Details, q34NeedsDetails } from '@/forms/questions';
import type { Profile } from '@/model/profile';
import { todayIso } from '@/lib/dates';
import { filled, issueCollector } from './rules';
import type { Issue } from './types';

export type QuestionsIssueCode =
  | 'questionDetails'
  | 'questionCountry'
  | 'questionIndigenousGroup'
  | 'questionIdNumber'
  | 'caseDateFiled'
  | 'caseStatus';

/**
 * Items 34–40: a Yes answer needs the follow-up the form asks for. Unanswered questions are not
 * reported here (progress shows them). Item 34's shared details are reported on `q34a.details`,
 * the path of the one field the wizard shows for it.
 */
export function validateQuestions(p: Profile, today: string = todayIso()): Issue[] {
  const qs = p.questions;
  const { issues, error } = issueCollector('questions');

  if (q34NeedsDetails(qs) && !filled(q34Details(qs))) error('q34a.details', 'questionDetails');

  for (const id of QUESTION_IDS) {
    const a = qs[id];
    if (!a || a.answer !== true || id === 'q34a' || id === 'q34b') continue;
    switch (FOLLOW_UP[id]) {
      case 'details':
        if (!filled(a.details)) error(`${id}.details`, 'questionDetails');
        break;
      case 'case':
        if (!filled(a.details)) error(`${id}.details`, 'questionDetails');
        if (!a.dateFiled) error(`${id}.dateFiled`, 'caseDateFiled');
        else if (a.dateFiled > today) error(`${id}.dateFiled`, 'dateFuture');
        if (!filled(a.caseStatus)) error(`${id}.caseStatus`, 'caseStatus');
        break;
      case 'country':
        if (!filled(a.country)) error(`${id}.country`, 'questionCountry');
        break;
      case 'specify':
        if (!filled(a.details)) error(`${id}.details`, 'questionIndigenousGroup');
        break;
      case 'idNumber':
        if (!filled(a.idNumber)) error(`${id}.idNumber`, 'questionIdNumber');
        break;
    }
  }
  return issues;
}
