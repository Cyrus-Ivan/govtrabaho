import { createEmptyProfile } from '@/model/profile';
import { emptyLearning, learningFirstRow, sortNewestFirst, type LearningEntry } from './learning';
import { validateLearning } from './validate/learning';

const TODAY = '2026-12-14';
const entry = (id: string, extra: Partial<LearningEntry> = {}): LearningEntry => ({
  ...emptyLearning(id),
  ...extra,
});
const check = (items: LearningEntry[], na = false) => {
  const p = createEmptyProfile();
  p.learning = { na, items };
  return validateLearning(p, TODAY).map((i) => `${i.path}:${i.code}:${i.severity}`);
};

describe('learning helpers', () => {
  it('sorts most recent first, undated entries last in their order', () => {
    const sorted = sortNewestFirst([
      entry('none1'),
      entry('old', { from: '2018-01-01' }),
      entry('new', { from: '2024-05-01' }),
      entry('none2'),
      entry('toOnly', { to: '2020-02-02' }),
    ]);
    expect(sorted.map((e) => e.id)).toEqual(['new', 'toOnly', 'old', 'none1', 'none2']);
  });

  it('starts one row lower on the 2017 form', () => {
    expect(learningFirstRow('pds-2026')).toBe(18);
    expect(learningFirstRow('pds-2025')).toBe(18);
    expect(learningFirstRow('pds-2017')).toBe(19);
  });
});

describe('validateLearning', () => {
  it('reports nothing for empty or complete entries', () => {
    expect(check([entry('a')])).toEqual([]);
    expect(
      check([
        entry('a', {
          title: 'Basic Course on Records Management',
          from: '2024-05-01',
          to: '2024-05-03',
          hours: 24,
          type: 'Technical',
          sponsor: 'Civil Service Commission',
        }),
      ]),
    ).toEqual([]);
  });

  it('flags a missing title, bad dates and hours', () => {
    expect(check([entry('a', { from: '2024-05-03', to: '2024-05-01', hours: 0 })])).toEqual([
      'learning.a.title:learningTitle:error',
      'learning.a.to:dateOrder:error',
      'learning.a.hours:hoursPositive:error',
    ]);
    expect(check([entry('a', { title: 'Leadership', from: '2027-01-01' })])).toEqual([
      'learning.a.from:dateFuture:error',
    ]);
  });

  it('warns about abbreviations in the title and sponsor', () => {
    expect(check([entry('a', { title: 'DILG orientation', sponsor: 'CSC' })])).toEqual([
      'learning.a.title:abbreviation:warning',
      'learning.a.sponsor:abbreviation:warning',
    ]);
  });

  it('checks nothing when marked not applicable', () => {
    expect(check([entry('a', { hours: 0 })], true)).toEqual([]);
  });
});
