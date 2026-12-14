import { findAbbreviations } from './abbreviations';
import { digitsOnly, filled, isEmail, isPhMobile, isTelephone, issueCollector } from './rules';

describe('validation rules', () => {
  it('checks common formats', () => {
    expect(filled('  ')).toBe(false);
    expect(digitsOnly('1234-5678 9')).toBe('123456789');
    expect(isPhMobile('0917 123 4567')).toBe(true);
    expect(isPhMobile('+639171234567')).toBe(true);
    expect(isPhMobile('9171234567')).toBe(false);
    expect(isTelephone('(02) 8123 4567')).toBe(true);
    expect(isTelephone('call me')).toBe(false);
    expect(isEmail('juan@example.com')).toBe(true);
    expect(isEmail('juan@')).toBe(false);
  });

  it('collects issues with the section prefix', () => {
    const c = issueCollector('work');
    c.error('a.from', 'dateFuture');
    c.warning('a.agency', 'abbreviation', { list: 'DepEd → Department of Education' });
    expect(c.issues).toEqual([
      { path: 'work.a.from', severity: 'error', code: 'dateFuture' },
      {
        path: 'work.a.agency',
        severity: 'warning',
        code: 'abbreviation',
        params: { list: 'DepEd → Department of Education' },
      },
    ]);
  });
});

describe('findAbbreviations', () => {
  it('finds acronyms and shortened words with their full forms', () => {
    expect(findAbbreviations('DepEd Division of Manila')).toEqual([
      { found: 'DepEd', full: 'Department of Education' },
    ]);
    expect(findAbbreviations('Rizal Elem. Sch.').map((f) => f.full)).toEqual([
      'Elementary',
      'School',
    ]);
    expect(findAbbreviations('UP Diliman')[0]?.full).toBe('University of the Philippines');
  });

  it('leaves full names and ordinary words alone', () => {
    expect(findAbbreviations('University of the Philippines Diliman')).toEqual([]);
    expect(findAbbreviations('Department of Education')).toEqual([]);
    expect(findAbbreviations('Up and coming da school')).toEqual([]);
  });
});
