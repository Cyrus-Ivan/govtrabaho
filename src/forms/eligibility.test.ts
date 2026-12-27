import { createEmptyProfile } from '@/model/profile';
import { emptyEligibility, eligibilityStarted, type EligibilityEntry } from './eligibility';
import { validateEligibility } from './validate/eligibility';

const TODAY = '2026-12-14';
const entry = (id: string, fields: Partial<EligibilityEntry> = {}) => ({
  ...emptyEligibility(id),
  ...fields,
});
const issuesFor = (items: EligibilityEntry[], na = false) => {
  const p = createEmptyProfile();
  p.eligibility = { na, items };
  return validateEligibility(p, TODAY).map((i) => `${i.path}:${i.severity}:${i.code}`);
};

describe('eligibility helpers', () => {
  it('treats an entry as started once anything is typed', () => {
    expect(eligibilityStarted(entry('a'))).toBe(false);
    expect(eligibilityStarted(entry('a', { rating: '85' }))).toBe(true);
  });
});

describe('validateEligibility', () => {
  it('reports nothing for empty, untouched or complete entries', () => {
    expect(issuesFor([])).toEqual([]);
    expect(issuesFor([entry('blank')])).toEqual([]);
    expect(
      issuesFor([
        entry('ok', {
          name: 'RA 1080 (Board/Bar)',
          rating: '85.50',
          examDate: '2015-08-15',
          examPlace: 'Manila',
          licenseNumber: '0123456',
          validUntil: '2027-08-15',
        }),
      ]),
    ).toEqual([]);
  });

  it('asks for a name and flags a future or out-of-order date', () => {
    expect(
      issuesFor([
        entry('x', { examDate: '2030-01-01' }),
        entry('y', {
          name: 'Career Service Professional',
          examDate: '2020-05-01',
          validUntil: '2019-01-01',
          licenseNumber: '1',
        }),
      ]),
    ).toEqual([
      'eligibility.x.name:error:eligibilityName',
      'eligibility.x.examDate:error:dateFuture',
      'eligibility.y.validUntil:error:validUntilOrder',
    ]);
  });

  it('warns when a license number has no validity date, and the other way round', () => {
    expect(
      issuesFor([
        entry('a', { name: 'RA 1080', licenseNumber: '0123456' }),
        entry('b', { name: 'RA 1080', validUntil: '2027-01-01' }),
      ]),
    ).toEqual([
      'eligibility.a.validUntil:warning:licenseValidity',
      'eligibility.b.licenseNumber:warning:validityLicense',
    ]);
  });

  it('ignores the list when marked not applicable', () => {
    expect(issuesFor([entry('x', { examDate: '2030-01-01' })], true)).toEqual([]);
  });

  it('does not flag abbreviated eligibility names', () => {
    expect(issuesFor([entry('a', { name: 'CES/CSEE' })])).toEqual([]);
  });
});
