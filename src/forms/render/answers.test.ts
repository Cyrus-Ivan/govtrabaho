import { loadLayout } from '@/forms/layouts';
import { PDS_VERSIONS } from '@/forms/versions';
import { textWidth } from '@/lib/textWidth';
import { sampleProfile } from '@/test/sampleProfile';
import { ANSWER_INDENT } from './context';
import { toRenderModel } from './model';

/** Cell padding and indent step (`FormPage`), and how much Arial Narrow narrows Arial. */
const PAD = 1.5;
const INDENT_STEP = 9;
const NARROW = 0.82;

describe.each(PDS_VERSIONS)('answers on %s', (version) => {
  async function build() {
    const p = sampleProfile();
    p.meta.pdsVersion = version;
    const layout = await loadLayout(version);
    return { layout, values: toRenderModel(p, layout).pages.flatMap((page) => page.values) };
  }

  it('have one look: left-aligned with a gap from the border, in one font', async () => {
    const { layout, values } = await build();
    expect(values.length).toBeGreaterThan(50);
    expect(new Set(values.map((v) => v.h_align))).toEqual(new Set(['left']));
    expect(new Set(values.map((v) => v.indent))).toEqual(new Set([ANSWER_INDENT]));
    const fonts = new Set(values.map((v) => v.font));
    expect(fonts.size).toBe(1);
    expect(layout.fonts[[...fonts][0]!]).toEqual({ family: 'Arial Narrow', size: 9, bold: true });
  });

  it('fit their cells, on one line where the cell does not wrap', async () => {
    const { layout, values } = await build();
    for (const v of values) {
      const font = layout.fonts[v.font]!;
      expect(font.size * 1.15, v.ref).toBeLessThanOrEqual(v.h);
      if (v.wrap) continue;
      const width = textWidth(v.text, font.size, font.bold) * NARROW;
      const room = v.w - 2 * PAD - ANSWER_INDENT * INDENT_STEP;
      expect(width, `${v.ref}: ${v.text}`).toBeLessThanOrEqual(room);
    }
  });
});
