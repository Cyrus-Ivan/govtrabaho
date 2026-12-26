import { emptyLearning, sortNewestFirst } from '@/forms/learning';
import { emptyWork, sortWorkByDate } from '@/forms/work';
import { sampleProfile } from '@/test/sampleProfile';
import { validateFamily } from './family';
import { validateLearning } from './learning';
import { validateWork } from './work';

const TODAY = '2026-12-14';
const codes = (issues: Array<{ path: string; code: string }>) =>
  issues.map((i) => `${i.path}:${i.code}`);

describe('dates that do not add up', () => {
  it('questions a job from before the applicant was born, or centuries ago', () => {
    const p = sampleProfile();
    p.personal.birthDate = '1990-03-07';
    const job = {
      ...emptyWork('a'),
      to: '1999-01-01',
      positionTitle: 'Clerk',
      agency: 'City Hall',
    };
    p.work.items = [{ ...job, from: '1980-01-01' }];
    expect(codes(validateWork(p, TODAY))).toEqual(['work.a.from:workBeforeBirth']);
    p.personal.birthDate = '';
    p.work.items = [{ ...job, from: '0201-01-01' }];
    expect(codes(validateWork(p, TODAY))).toEqual(['work.a.from:dateTooOld']);
  });

  it('questions a child who is not younger than the parent', () => {
    const p = sampleProfile();
    p.personal.birthDate = '1990-03-07';
    p.family.children = {
      na: false,
      items: [{ id: 'c', fullName: 'Ana Cruz', birthDate: '1989-01-01' }],
    };
    expect(codes(validateFamily(p, TODAY))).toEqual(['family.children.c.birthDate:childOlder']);
  });
});

describe('the order the form asks for', () => {
  it('is checked for jobs and trainings, and sorting settles it', () => {
    const p = sampleProfile();
    const job = (id: string, from: string, to: string) => ({
      ...emptyWork(id),
      from,
      to,
      positionTitle: 'Clerk',
      agency: 'City Hall',
    });
    p.work.items = [job('a', '2010-01-01', '2012-01-01'), job('b', '2015-01-01', '2016-01-01')];
    expect(codes(validateWork(p, TODAY))).toEqual(['work.order:workOrder']);
    p.work.items = sortWorkByDate(p.work.items);
    expect(validateWork(p, TODAY)).toEqual([]);

    const training = (id: string, from: string) => ({
      ...emptyLearning(id),
      title: 'Records Management',
      from,
      to: from,
    });
    p.learning = { na: false, items: [training('a', '2019-01-01'), training('b', '2022-01-01')] };
    expect(codes(validateLearning(p, TODAY))).toEqual(['learning.order:learningOrder']);
    p.learning.items = sortNewestFirst(p.learning.items);
    expect(validateLearning(p, TODAY)).toEqual([]);
  });
});
