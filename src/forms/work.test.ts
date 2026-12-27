import type { PdsVersionId } from '@/forms/versions';
import { createEmptyProfile } from '@/model/profile';
import { validateWork } from './validate/work';
import { emptyWork, sortWorkByDate, workStarted, type WorkEntry } from './work';

const TODAY = '2026-12-14';
const job = (id: string, fields: Partial<WorkEntry> = {}): WorkEntry => ({
  ...emptyWork(id),
  ...fields,
});
const complete = (id: string, fields: Partial<WorkEntry> = {}) =>
  job(id, {
    from: '2020-01-06',
    to: '2022-12-31',
    positionTitle: 'Administrative Officer II',
    agency: 'Department of Education',
    monthlySalary: 21877,
    salaryGradeStep: '11-1',
    appointmentStatus: 'Permanent',
    governmentService: true,
    ...fields,
  });
const issuesFor = (items: WorkEntry[], version: PdsVersionId = 'pds-2026', na = false) => {
  const p = createEmptyProfile();
  p.meta.pdsVersion = version;
  p.work = { na, items };
  return validateWork(p, TODAY).map((i) => `${i.path}:${i.severity}:${i.code}`);
};

describe('work helpers', () => {
  it('treats an entry as started once anything is typed or chosen', () => {
    expect(workStarted(job('a'))).toBe(false);
    expect(workStarted(job('a', { governmentService: false }))).toBe(true);
    expect(workStarted(job('a', { present: true }))).toBe(true);
  });

  it('sorts newest first: the current job, then by end or start date; undated last', () => {
    const sorted = sortWorkByDate([
      job('undated'),
      job('old', { from: '2010-01-01', to: '2012-01-01' }),
      job('current', { from: '2020-01-01', present: true, to: '2021-01-01' }),
      job('recent', { from: '2015-01-01', to: '2019-12-31' }),
      job('onlyStart', { from: '2014-01-01' }),
      job('undated2'),
    ]);
    expect(sorted.map((w) => w.id)).toEqual([
      'current',
      'recent',
      'onlyStart',
      'old',
      'undated',
      'undated2',
    ]);
  });
});

describe('validateWork', () => {
  it('reports nothing for empty, untouched or complete entries', () => {
    expect(issuesFor([])).toEqual([]);
    expect(issuesFor([job('blank')])).toEqual([]);
    expect(issuesFor([complete('ok'), complete('now', { present: true, to: '' })])).toEqual([]);
  });

  it('asks for dates, title and agency', () => {
    expect(issuesFor([job('x', { governmentService: false })])).toEqual([
      'work.x.from:error:workFrom',
      'work.x.to:warning:workTo',
      'work.x.positionTitle:error:positionTitle',
      'work.x.agency:error:workAgency',
    ]);
  });

  it('flags future and out-of-order dates, ignoring the end date of the current job', () => {
    expect(
      issuesFor([
        complete('future', { from: '2027-01-01', to: '2027-02-01' }),
        complete('order', { from: '2020-01-01', to: '2019-01-01' }),
        complete('present', { from: '2020-01-01', to: '2019-01-01', present: true }),
      ]),
    ).toEqual([
      'work.future.from:error:dateFuture',
      'work.future.to:error:dateFuture',
      'work.order.to:error:workDateOrder',
    ]);
  });

  it('checks the salary and the grade format only where the form prints them', () => {
    const items = [complete('a', { monthlySalary: 0, salaryGradeStep: '1-1' })];
    expect(issuesFor(items)).toEqual([
      'work.a.monthlySalary:error:salaryPositive',
      'work.a.salaryGradeStep:error:salaryGradeFormat',
    ]);
    expect(issuesFor(items, 'pds-2017')).toHaveLength(2);
    expect(issuesFor(items, 'pds-2025')).toEqual([]);
    expect(issuesFor([complete('b', { salaryGradeStep: '24-2' })])).toEqual([]);
  });

  it('warns about an abbreviated agency name', () => {
    expect(issuesFor([complete('a', { agency: 'DepEd Division of Manila' })])).toEqual([
      'work.a.agency:warning:abbreviation',
    ]);
  });

  it('ignores the list when marked not applicable', () => {
    expect(issuesFor([job('x', { from: '2030-01-01' })], 'pds-2026', true)).toEqual([]);
  });
});
