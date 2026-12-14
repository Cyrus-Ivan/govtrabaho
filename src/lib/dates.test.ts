import { autoSlash, formatDate, isRealDate, parseDate } from './dates';

describe('dates', () => {
  it('formats ISO dates in each version format', () => {
    expect(formatDate('1990-03-07', 'dd/mm/yyyy')).toBe('07/03/1990');
    expect(formatDate('1990-03-07', 'mm/dd/yyyy')).toBe('03/07/1990');
    expect(formatDate('', 'dd/mm/yyyy')).toBe('');
    expect(formatDate('garbage', 'dd/mm/yyyy')).toBe('');
  });

  it('parses typed dates in the given order', () => {
    expect(parseDate('07/03/1990', 'dd/mm/yyyy')).toBe('1990-03-07');
    expect(parseDate('07/03/1990', 'mm/dd/yyyy')).toBe('1990-07-03');
    expect(parseDate('7-3-1990', 'dd/mm/yyyy')).toBe('1990-03-07');
    expect(parseDate(' 7.3.1990 ', 'dd/mm/yyyy')).toBe('1990-03-07');
    expect(parseDate('', 'dd/mm/yyyy')).toBe('');
  });

  it('rejects dates that do not exist or are incomplete', () => {
    expect(parseDate('31/04/1990', 'dd/mm/yyyy')).toBeNull();
    expect(parseDate('13/13/1990', 'dd/mm/yyyy')).toBeNull();
    expect(parseDate('12/31/1990', 'dd/mm/yyyy')).toBeNull();
    expect(parseDate('07/03/90', 'dd/mm/yyyy')).toBeNull();
    expect(parseDate('07/03', 'dd/mm/yyyy')).toBeNull();
  });

  it('handles leap years', () => {
    expect(parseDate('29/02/2024', 'dd/mm/yyyy')).toBe('2024-02-29');
    expect(parseDate('29/02/2023', 'dd/mm/yyyy')).toBeNull();
    expect(isRealDate(2000, 2, 29)).toBe(true);
    expect(isRealDate(1900, 2, 29)).toBe(false);
  });

  it('inserts slashes while typing digits', () => {
    expect(autoSlash('0', '')).toBe('0');
    expect(autoSlash('07', '0')).toBe('07/');
    expect(autoSlash('07/0', '07/')).toBe('07/0');
    expect(autoSlash('07/03', '07/0')).toBe('07/03/');
    expect(autoSlash('07/03/1990', '07/03/199')).toBe('07/03/1990');
    expect(autoSlash('07031990', '')).toBe('07/03/1990');
    // Deleting keeps what is left; own separators are left alone.
    expect(autoSlash('07', '07/')).toBe('07');
    expect(autoSlash('7/3/1990', '7/3/199')).toBe('7/3/1990');
  });
});
