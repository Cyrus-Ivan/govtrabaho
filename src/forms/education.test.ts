import { createEmptyProfile, type EducationEntry } from '@/model/profile';
import { emptyEducation, entriesOf, withLevel } from './education';
import { validateEducation } from './validate/education';

const entry = (
  id: string,
  level: EducationEntry['level'],
  extra: Partial<EducationEntry> = {},
) => ({
  ...emptyEducation(id, level),
  ...extra,
});

describe('education helpers', () => {
  it('keeps entries grouped in form order when one level changes', () => {
    const all = [entry('c', 'college'), entry('e', 'elementary')];
    const next = withLevel(all, 'secondary', [entry('s', 'secondary')]);
    expect(next.map((e) => e.id)).toEqual(['e', 's', 'c']);
    expect(entriesOf(next, 'college').map((e) => e.id)).toEqual(['c']);
  });
});

describe('validateEducation', () => {
  const NOW = new Date('2026-12-14T00:00:00');
  const check = (...entries: EducationEntry[]) => {
    const p = createEmptyProfile();
    p.education = entries;
    return validateEducation(p, NOW).map((i) => `${i.path}:${i.code}:${i.severity}`);
  };

  it('reports nothing for empty or complete entries', () => {
    expect(check(entry('a', 'elementary'))).toEqual([]);
    expect(
      check(
        entry('a', 'elementary', {
          school: 'Rizal ES',
          fromYear: '1996',
          toYear: '2002',
          yearGraduated: '2002',
        }),
      ),
    ).toEqual([]);
    expect(
      check(
        entry('b', 'college', {
          school: 'University of the Philippines',
          highestLevelUnits: '72 units',
        }),
      ),
    ).toEqual([]);
  });

  it('flags a missing school name, future and out-of-order years', () => {
    expect(
      check(
        entry('a', 'college', {
          degree: 'BS Math',
          fromYear: '2030',
          toYear: '2020',
          yearGraduated: '2031',
        }),
      ),
    ).toEqual([
      'education.a.school:schoolName:error',
      'education.a.fromYear:yearFuture:error',
      'education.a.toYear:yearOrder:error',
      'education.a.yearGraduated:yearFuture:error',
    ]);
    expect(
      check(
        entry('a', 'college', {
          school: 'University of the Philippines',
          fromYear: '2010',
          yearGraduated: '2008',
        }),
      ),
    ).toEqual(['education.a.yearGraduated:yearOrder:error']);
  });

  it('warns about abbreviated school names', () => {
    expect(check(entry('a', 'college', { school: 'UP Diliman', yearGraduated: '2010' }))).toEqual([
      'education.a.school:abbreviation:warning',
    ]);
  });

  it('warns when the outcome is missing or contradictory', () => {
    expect(check(entry('a', 'college', { school: 'University of the Philippines' }))).toEqual([
      'education.a.yearGraduated:educationOutcome:warning',
    ]);
    expect(
      check(
        entry('a', 'college', {
          school: 'University of the Philippines',
          yearGraduated: '2010',
          highestLevelUnits: '72 units',
        }),
      ),
    ).toEqual(['education.a.highestLevelUnits:educationBothOutcomes:warning']);
  });
});
