import { emptyWork } from '@/forms/work';
import { sampleProfile } from '@/test/sampleProfile';
import { validateFamily } from './family';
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
