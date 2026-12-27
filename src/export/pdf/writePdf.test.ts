import { PDFDocument, PDFPage } from 'pdf-lib';
import regular from '@fontsource/arimo/files/arimo-latin-400-normal.woff?inline';
import bold from '@fontsource/arimo/files/arimo-latin-700-normal.woff?inline';
import italic from '@fontsource/arimo/files/arimo-latin-400-italic.woff?inline';
import boldItalic from '@fontsource/arimo/files/arimo-latin-700-italic.woff?inline';
import extRegular from '@fontsource/arimo/files/arimo-latin-ext-400-normal.woff?inline';
import extBold from '@fontsource/arimo/files/arimo-latin-ext-700-normal.woff?inline';
import { loadLayout } from '@/forms/layouts';
import { toRenderModel } from '@/forms/render/model';
import { createEmptyProfile } from '@/model/profile';
import { breakLines, placeText, type Measure } from './textLayout';
import { writePdf, type FontFiles } from './writePdf';

/** The fonts as data URLs (Vite `?inline`), decoded to bytes. */
const font = (dataUrl: string) =>
  Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(',') + 1)), (c) => c.charCodeAt(0));
const fonts: FontFiles = {
  regular: font(regular),
  bold: font(bold),
  italic: font(italic),
  boldItalic: font(boldItalic),
};

/** Every character is 5 points wide at any size. */
const measure: Measure = (text) => text.length * 5;
const arial = { family: 'Arial', size: 10 } as const;

describe('text layout', () => {
  it('wraps at spaces, keeps newlines, and lets trailing spaces hang', () => {
    const lines = breakLines([{ text: 'aaaa bbbb cc\ndd', font: arial }], 50, measure, 10);
    expect(lines.map((l) => l.segments.map((s) => s.text).join(''))).toEqual([
      'aaaa bbbb ',
      'cc',
      'dd',
    ]);
    expect(lines[0]!.width).toBe(45);
  });

  it('aligns and squeezes like the preview', () => {
    const placed = placeText(
      {
        box: { x: 0, y: 0, w: 103, h: 20 },
        runs: [{ text: 'abc', font: { family: 'Arial Narrow', size: 10 } }],
        font: { family: 'Arial Narrow', size: 10 },
        h: 'right',
        v: 'bottom',
        wrap: false,
      },
      measure,
    );
    expect(placed.squeeze).toBeCloseTo(0.82);
    // Text area is 1.5…101.5; the squeezed 15 pt of text ends at its right edge.
    expect(placed.lines[0]!.x + 15 * 0.82).toBeCloseTo(101.5);
  });
});

describe('writePdf', () => {
  it('writes every page at the chosen paper size, with the answers', async () => {
    const profile = createEmptyProfile();
    profile.personal.name.surname = 'Dela Cruz';
    profile.personal.name.firstName = 'Juan Ñiño';
    profile.personal.sexAtBirth = 'male';
    const layout = await loadLayout('pds-2026');
    const pdf = await writePdf({
      layout,
      model: toRenderModel(profile, layout),
      paper: { size: { preset: 'a4' }, scaling: 'fit', margins: 'normal' },
      fonts,
      title: 'CS Form No. 212, Revised 2026',
    });

    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBe(layout.pages.length);
    const { width, height } = doc.getPage(0).getSize();
    expect(width).toBeCloseTo((210 / 25.4) * 72, 1);
    expect(height).toBeCloseTo((297 / 25.4) * 72, 1);
    expect(doc.getTitle()).toBe('CS Form No. 212, Revised 2026');
  }, 30_000);

  it('prints ₱ and letters the basic font file lacks', async () => {
    const profile = createEmptyProfile();
    profile.personal.name.surname = 'Kőszeg ₱100';
    const layout = await loadLayout('pds-2026');
    const extendedFonts = {
      regular: font(extRegular),
      bold: font(extBold),
      italic: font(extRegular),
      boldItalic: font(extBold),
    };
    const drawn: Array<[string, number]> = [];
    const spy = vi.spyOn(PDFPage.prototype, 'drawText').mockImplementation((text, options) => {
      if (/[₱ő]|K|szeg|100/.test(text) && options!.font!.name.length)
        drawn.push([text, options!.x!]);
    });
    await writePdf({
      layout,
      model: toRenderModel(profile, layout),
      paper: { size: { preset: 'a4' }, scaling: 'fit', margins: 'normal' },
      fonts,
      extendedFonts,
    });
    spy.mockRestore();
    const texts = drawn.map(([text]) => text);
    const start = texts.indexOf('K');
    expect(texts.slice(start, start + 5)).toEqual(['K', 'ő', 'szeg ', '₱', '100']);
    // Each piece starts where the one before it ends.
    const xs = drawn.slice(start, start + 5).map(([, x]) => x);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
    expect(new Set(xs).size).toBe(5);
  }, 30_000);
});
