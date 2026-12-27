import { createEmptyProfile, QUESTION_IDS, type Profile } from '@/model/profile';
import { validateQuestions } from './questions';

const TODAY = '2026-12-14';
function check(edit: (q: Profile['questions']) => void) {
  const p = createEmptyProfile();
  edit(p.questions);
  return validateQuestions(p, TODAY).map((i) => `${i.path}:${i.code}`);
}

describe('validateQuestions', () => {
  it('reports nothing for unanswered questions or No answers', () => {
    expect(check(() => {})).toEqual([]);
    expect(check((q) => QUESTION_IDS.forEach((id) => void (q[id].answer = false)))).toEqual([]);
  });

  it('asks for the follow-up of every Yes answer', () => {
    expect(check((q) => QUESTION_IDS.forEach((id) => void (q[id].answer = true)))).toEqual([
      'questions.q34a.details:questionDetails',
      'questions.q35a.details:questionDetails',
      'questions.q35b.details:questionDetails',
      'questions.q35b.dateFiled:caseDateFiled',
      'questions.q35b.caseStatus:caseStatus',
      'questions.q36.details:questionDetails',
      'questions.q37.details:questionDetails',
      'questions.q38a.details:questionDetails',
      'questions.q38b.details:questionDetails',
      'questions.q39.country:questionCountry',
      'questions.q40a.details:questionIndigenousGroup',
      'questions.q40b.idNumber:questionIdNumber',
      'questions.q40c.idNumber:questionIdNumber',
    ]);
  });

  it('accepts complete Yes answers', () => {
    expect(
      check((q) => {
        q.q34b = { answer: true, details: 'Cousin, Municipal Mayor' };
        q.q35b = {
          answer: true,
          details: 'Case No. 123',
          dateFiled: '2020-01-15',
          caseStatus: 'Dismissed',
        };
        q.q37 = { answer: true, details: 'Resigned from ABC Corp., 2019' };
        q.q39 = { answer: true, details: '', country: 'Canada' };
        q.q40a = { answer: true, details: 'Ifugao' };
        q.q40b = { answer: true, details: '', idNumber: '13-7404-000-0001234' };
      }),
    ).toEqual([]);
  });

  it('shares item 34’s details between a and b', () => {
    // Only b is Yes, but the shared text is stored on a as well.
    expect(
      check((q) => {
        q.q34b.answer = true;
        q.q34a.details = 'Uncle, Regional Director';
      }),
    ).toEqual([]);
    expect(check((q) => void (q.q34b.answer = true))).toEqual([
      'questions.q34a.details:questionDetails',
    ]);
  });

  it('rejects a filing date in the future and blank-only details', () => {
    expect(
      check((q) => {
        q.q35b = { answer: true, details: '  ', dateFiled: '2027-01-01', caseStatus: 'Pending' };
      }),
    ).toEqual(['questions.q35b.details:questionDetails', 'questions.q35b.dateFiled:dateFuture']);
  });
});
