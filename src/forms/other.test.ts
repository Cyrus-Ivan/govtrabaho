import { createEmptyProfile } from '@/model/profile';
import { otherFirstRow } from './other';
import { validateOther } from './validate/other';

const check = (other: Partial<ReturnType<typeof createEmptyProfile>['other']>) => {
  const p = createEmptyProfile();
  Object.assign(p.other, other);
  return validateOther(p).map((i) => `${i.path}:${i.code}:${i.severity}`);
};

describe('other information helpers', () => {
  it('starts one row lower on the 2017 form', () => {
    expect(otherFirstRow('pds-2026')).toBe(42);
    expect(otherFirstRow('pds-2025')).toBe(42);
    expect(otherFirstRow('pds-2017')).toBe(43);
  });
});

describe('validateOther', () => {
  it('reports nothing for empty lists, blank items, or items in full', () => {
    expect(check({})).toEqual([]);
    expect(
      check({
        skills: ['Public speaking', ''],
        distinctions: ['Outstanding Barangay Health Worker, Department of Health'],
        memberships: ['Philippine Association of Social Workers'],
      }),
    ).toEqual([]);
  });

  it('skips a list marked not applicable', () => {
    const na = { skills: false, distinctions: false, memberships: true };
    expect(check({ memberships: ['GSIS', 'GSIS'], na })).toEqual([]);
  });

  it('warns about repeated items in a list, ignoring case and spaces', () => {
    expect(check({ skills: ['Chess', ' chess '], memberships: ['Chess'] })).toEqual([
      'other.skills.1:otherDuplicate:warning',
    ]);
  });

  it('warns about abbreviations in recognitions and memberships, not skills', () => {
    expect(
      check({ skills: ['UP Pep Squad'], distinctions: ['DOH award'], memberships: ['GSIS'] }),
    ).toEqual([
      'other.distinctions.0:abbreviation:warning',
      'other.memberships.0:abbreviation:warning',
    ]);
  });
});
