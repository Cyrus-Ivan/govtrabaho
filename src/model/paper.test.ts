import { nearestExcelPaperSize, paperDimensionsMm } from './paper';
import { paperSizeSchema } from './schema';

describe('paper sizes', () => {
  it('resolves presets and custom sizes', () => {
    expect(paperDimensionsMm({ preset: 'a4' })).toEqual({ widthMm: 210, heightMm: 297 });
    expect(paperDimensionsMm({ preset: 'custom', widthMm: 200, heightMm: 300 })).toEqual({
      widthMm: 200,
      heightMm: 300,
    });
  });

  it('maps to Excel paper codes, falling back to the nearest preset for custom sizes', () => {
    expect(nearestExcelPaperSize({ preset: 'long' })).toBe(14);
    expect(nearestExcelPaperSize({ preset: 'legal' })).toBe(5);
    expect(nearestExcelPaperSize({ preset: 'custom', widthMm: 211, heightMm: 296 })).toBe(9);
  });

  it('bounds custom dimensions', () => {
    expect(
      paperSizeSchema.safeParse({ preset: 'custom', widthMm: 50, heightMm: 300 }).success,
    ).toBe(false);
    expect(
      paperSizeSchema.safeParse({ preset: 'custom', widthMm: 216, heightMm: 330 }).success,
    ).toBe(true);
  });
});
