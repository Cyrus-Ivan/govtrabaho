// @vitest-environment node
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { needsExtendedFont, toPrintable } from './printable';

const glyphs = (subset: string) =>
  new Set(
    (fontkit as unknown as { create(b: Uint8Array): { characterSet: number[] } }).create(
      readFileSync(`node_modules/@fontsource/arimo/files/arimo-${subset}-700-normal.woff`),
    ).characterSet,
  );

describe('toPrintable', () => {
  it('claims only characters the font files have', () => {
    const latin = glyphs('latin');
    const extended = glyphs('latin-ext');
    for (let code = 0x20; code < 0xfffe; code++) {
      if (code >= 0xd800 && code < 0xe000) continue;
      const ch = String.fromCodePoint(code);
      if (ch.normalize('NFC') !== ch || toPrintable(ch).text !== ch) continue;
      expect((needsExtendedFont(ch) ? extended : latin).has(code), code.toString(16)).toBe(true);
    }
  });

  it('keeps names, pesos and typographic marks', () => {
    const text = 'Niño Muñoz-Łukasz, ₱25,000 – “A” • 50% ½';
    expect(toPrintable(text)).toEqual({ text, lost: [] });
    expect(needsExtendedFont(text)).toBe(true);
    expect(needsExtendedFont('Niño Muñoz – “A”')).toBe(false);
  });

  it('composes letters, spells out symbols and drops invisible marks', () => {
    expect(toPrintable('Nin\u0303o')).toEqual({ text: 'Niño', lost: [] });
    expect(toPrintable('GWA ≥ 90\u200d')).toEqual({ text: 'GWA >= 90', lost: [] });
  });

  it('marks and reports what cannot be printed', () => {
    expect(toPrintable('Award 🏆🏆 李')).toEqual({ text: 'Award ?? ?', lost: ['🏆', '李'] });
  });
});
