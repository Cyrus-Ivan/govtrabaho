// @vitest-environment node
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { unpackWoff } from './woff';

interface Font {
  characterSet: number[];
  numGlyphs: number;
  layout(text: string): { glyphs: Array<{ id: number; advanceWidth: number }> };
}
const open = (bytes: Uint8Array) =>
  (fontkit as unknown as { create(b: Uint8Array): Font }).create(bytes);

describe('unpackWoff', () => {
  it.each(['latin-400-normal', 'latin-ext-700-normal'])('gives the same font: %s', async (name) => {
    const woff = new Uint8Array(
      readFileSync(`node_modules/@fontsource/arimo/files/arimo-${name}.woff`),
    );
    const plain = await unpackWoff(woff);
    expect([...plain.subarray(0, 4)]).toEqual([0, 1, 0, 0]);
    const [a, b] = [open(woff), open(plain)];
    expect(b.numGlyphs).toBe(a.numGlyphs);
    expect(b.characterSet).toEqual(a.characterSet);
    const shape = (f: Font) => f.layout('Aő').glyphs.map((g) => [g.id, g.advanceWidth]);
    expect(shape(b)).toEqual(shape(a));
  });

  it('leaves other fonts alone', async () => {
    const ttf = new Uint8Array([0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(await unpackWoff(ttf)).toBe(ttf);
  });
});
