import { findAbbreviations } from './abbreviations';
import {
  digitsOnly,
  filled,
  isEmail,
  isMobile,
  isNA,
  isOutOfOrder,
  isTelephone,
  issueCollector,
} from './rules';

describe('validation rules', () => {
  it('checks common formats', () => {
    expect(filled('  ')).toBe(false);
    expect(digitsOnly('1234-5678 9')).toBe('123456789');
    expect(isMobile('0917 123 4567')).toBe(true);
    expect(isMobile('+639171234567')).toBe(true);
    expect(isMobile('9171234567')).toBe(false);
    expect(isTelephone('(02) 8123 4567')).toBe(true);
    expect(isTelephone('call me')).toBe(false);
    expect(isEmail('juan@example.com')).toBe(true);
    expect(isEmail('juan@')).toBe(false);
  });

  it('accepts extensions, several numbers and numbers from other countries', () => {
    for (const s of ['(02) 8123 4567 loc. 123', '8123-4567 local 12', '8123 4567 / 8765 4321'])
      expect(isTelephone(s), s).toBe(true);
    expect(isTelephone('8123 4567 near the school')).toBe(false);
    for (const s of ['+1 (415) 555-0132', '+971 50 123 4567', '09171234567 / 0918 765 4321'])
      expect(isMobile(s), s).toBe(true);
    // A Philippine number still has to be complete.
    expect(isMobile('+63 917 123')).toBe(false);
  });

  it('knows the ways people write N/A', () => {
    for (const s of ['N/A', 'n/a', 'NA', 'N.A.', 'Not applicable']) expect(isNA(s), s).toBe(true);
    for (const s of ['', 'none', 'Naga', 'N/A 123']) expect(isNA(s), s).toBe(false);
  });

  it('asks for a new order only when an entry is clearly above a later one', () => {
    const job = (from: string, to: string, present = false) => ({ from, to, present });
    const old = job('2010-01-01', '2012-01-01');
    const recent = job('2015-01-01', '', true);
    expect(isOutOfOrder([recent, old])).toBe(false);
    expect(isOutOfOrder([old, recent])).toBe(true);
    // A long job that contains a short one can be on either side of it.
    const long = job('2009-01-01', '2014-01-01');
    expect(isOutOfOrder([long, old])).toBe(false);
    expect(isOutOfOrder([old, long])).toBe(false);
    expect(isOutOfOrder([job('', ''), recent])).toBe(false);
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
