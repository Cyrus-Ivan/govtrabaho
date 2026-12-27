import { formatAmount, parseAmount } from './numbers';

describe('peso amounts', () => {
  it('parses figures with or without thousands separators and a peso sign', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount(' 21877 ')).toBe(21877);
    expect(parseAmount('21,877.00')).toBe(21877);
    expect(parseAmount('₱ 1,234,567.5')).toBe(1234567.5);
    expect(parseAmount('PHP 500')).toBe(500);
  });

  it('rejects misplaced commas, letters and extra decimals', () => {
    for (const bad of ['21,87', '2,1877', '21877.123', 'abc', '1.2.3', '-500'])
      expect(parseAmount(bad)).toBeNaN();
  });

  it('formats with thousands separators and 2 decimals', () => {
    expect(formatAmount(21877)).toBe('21,877.00');
    expect(formatAmount(1234567.5)).toBe('1,234,567.50');
    expect(formatAmount(0.5)).toBe('0.50');
  });
});
