import { PAPER_PRESETS, paperDimensionsMm } from '@/model/paper';
import { sampleProfile } from '@/test/sampleProfile';
import { placePage } from './placement';
import { buildWes } from './wes';

const text = (out: ReturnType<typeof buildWes>) =>
  out.model.pages.flatMap((p) => p.values.map((v) => v.text));

describe('buildWes', () => {
  it('prints the official wording and the applicant’s details', () => {
    const out = text(buildWes(sampleProfile()));
    expect(out).toEqual(
      expect.arrayContaining([
        'Attachment to CS Form No. 212',
        'WORK EXPERIENCE SHEET',
        'Supervising Administrative Officer',
        '1 March 2021 – Present',
        'Administrative Officer V',
        'Human Resource Management Division',
        'Maria Santos',
        'Department of Education, Pasig City, Metro Manila',
        'Cleared a backlog of 1,200 personnel records in six months.',
        'JUANA SANTOS DELA CRUZ JR.',
        '(Signature over Printed Name of Employee/Applicant)',
        'Date: 20/12/2026',
        'Page 1 of 1',
      ]),
    );
  });

  it('follows the 2017 sheet’s formats', () => {
    const p = sampleProfile();
    p.meta.wesVersion = 'wes-2017';
    const out = text(buildWes(p));
    expect(out).toContain('March 1, 2021 – Present');
    expect(out).toContain('Date: 12/20/2026');
  });

  it('breaks long sheets into pages, with every line on its page and unique references', () => {
    const p = sampleProfile();
    p.wes.entries[0]!.duties = Array.from(
      { length: 50 },
      (_, i) => `Duty ${i + 1} ${'word '.repeat(60)}`,
    );
    const { layout, model } = buildWes(p);
    expect(layout.pages.length).toBeGreaterThan(1);
    expect(model.pages).toHaveLength(layout.pages.length);
    const all = model.pages.flatMap((m) => m.values.map((v) => v.text));
    expect(all.some((t) => t.startsWith('Duty 50 '))).toBe(true);
    expect(all).toContain(`Page ${layout.pages.length} of ${layout.pages.length}`);
    model.pages.forEach((m, i) => {
      const page = layout.pages[i]!;
      for (const v of m.values) {
        expect(v.y + v.h).toBeLessThanOrEqual(page.height + 0.01);
        expect(v.x).toBeGreaterThanOrEqual(0);
      }
      const refs = m.values.map((v) => v.ref);
      expect(new Set(refs).size).toBe(refs.length);
    });
  });

  it('fills the chosen paper exactly', () => {
    for (const preset of Object.keys(PAPER_PRESETS) as Array<keyof typeof PAPER_PRESETS>) {
      const p = sampleProfile();
      p.meta.paper.size = { preset };
      const { layout } = buildWes(p);
      const at = placePage(layout.pages[0]!, p.meta.paper);
      expect(at.scale).toBeCloseTo(1, 5);
      expect(at.clipped).toBe(false);
      const { widthMm } = paperDimensionsMm(p.meta.paper.size);
      expect(at.paperWidth).toBeCloseTo((widthMm * 72) / 25.4, 3);
    }
  });

  it('prints as typed even when the PDS is in capital letters', () => {
    const p = sampleProfile();
    p.meta.uppercase = true;
    const upper = text(buildWes(p));
    p.meta.uppercase = false;
    expect(upper).toEqual(text(buildWes(p)));
  });

  it('signs electronically on the 2025 sheet only', () => {
    const p = sampleProfile();
    p.declaration.signatureAssetId = 'sig';
    const images = () => buildWes(p).model.pages.flatMap((m) => m.images);
    expect(images()).toHaveLength(1);
    p.meta.wesVersion = 'wes-2017';
    expect(images()).toHaveLength(0);
  });

  it('still gives one page with the headings when no job is included', () => {
    const p = sampleProfile();
    p.wes.entries = [];
    const { layout, model } = buildWes(p);
    expect(layout.pages).toHaveLength(1);
    expect(model.pages[0]!.values.map((v) => v.text)).toContain('WORK EXPERIENCE SHEET');
  });
});
