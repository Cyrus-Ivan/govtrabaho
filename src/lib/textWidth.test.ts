import { textWidth, wrapText } from './textWidth';

describe('textWidth', () => {
  it('uses the Arial widths', () => {
    expect(textWidth('i', 1000)).toBe(222);
    expect(textWidth('i', 1000, true)).toBe(278);
    expect(textWidth('MW', 10)).toBeCloseTo(17.77);
  });

  it('gives accented letters their plain width and other signs a wide one, so they never overflow', () => {
    expect(textWidth('ñ', 1000)).toBe(textWidth('n', 1000));
    expect(textWidth('₱', 1000)).toBeGreaterThan(textWidth('n', 1000));
    expect(textWidth('…', 1000)).toBe(1000);
  });
});

describe('wrapText', () => {
  it('breaks at spaces, keeping lines within the width', () => {
    const lines = wrapText('one two three four five six seven', 10, 60);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join(' ')).toBe('one two three four five six seven');
    for (const line of lines) expect(textWidth(line, 10)).toBeLessThanOrEqual(60);
  });

  it('keeps line breaks and splits words wider than a line', () => {
    expect(wrapText('a\nb', 10, 100)).toEqual(['a', 'b']);
    const lines = wrapText('x'.repeat(100), 10, 50);
    expect(lines.join('')).toBe('x'.repeat(100));
    for (const line of lines) expect(textWidth(line, 10)).toBeLessThanOrEqual(50);
  });

  it('leaves room beside a label on the first line', () => {
    const [first, second] = wrapText('aaaa bbbb', 10, 100, { firstLineWidth: 30 });
    expect(first).toBe('aaaa');
    expect(second).toBe('bbbb');
  });

  it('does not loop on an empty text or a narrow first line', () => {
    expect(wrapText('', 10, 100)).toEqual(['']);
    expect(wrapText('abc', 10, 100, { firstLineWidth: 1 }).join('')).toBe('abc');
  });
});
