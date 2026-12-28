import { loadLayout } from '@/forms/layouts';
import { PDS_VERSIONS, type PdsVersionId } from '@/forms/versions';
import { textWidth } from '@/lib/textWidth';
import type { Profile } from '@/model/profile';
import { sampleProfile } from '@/test/sampleProfile';
import { LINE_HEIGHT, MIN_ANSWER_SIZE, roomFor } from './fit';
import { buildPds } from './pds';

const CASE =
  'Filed in 2019 before the Office of the Ombudsman, dismissed for lack of merit on 12 March 2020';

async function build(version: PdsVersionId, edit: (p: Profile) => void) {
  const p = sampleProfile();
  p.meta.pdsVersion = version;
  p.meta.uppercase = false;
  edit(p);
  const { layout, model } = buildPds(p, await loadLayout(version));
  const value = (sheet: string, ref: string) =>
    model.pages.find((x) => x.sheet === sheet)!.values.find((v) => v.ref === ref)!;
  return { layout, model, value };
}

const yes = (p: Profile, q: 'q35b' | 'q36' | 'q37', details: string) => {
  p.questions[q] = { ...p.questions[q]!, answer: true, details };
};

describe.each(PDS_VERSIONS)('fitting answers on %s', (version) => {
  it('leaves short answers at their normal size', async () => {
    const { model, value } = await build(version, () => {});
    expect(value('C1', 'D10:N10').size).toBeUndefined();
    expect(value('C1', 'D10:N10').lines).toBeUndefined();
    expect(model.attachments).toEqual([]);
  });

  it('wraps and shrinks a longer answer, losing none of it', async () => {
    const { model, value } = await build(version, (p) => yes(p, 'q36', CASE));
    const v = value('C4', 'I25:L25');
    expect(v.size).toBeLessThan(9);
    expect(v.size).toBeGreaterThanOrEqual(MIN_ANSWER_SIZE);
    expect(v.lines!.join(' ')).toBe(CASE);
    expect(model.attachments).toEqual([]);
  });

  it('keeps every line inside its cell, however long the answers are', async () => {
    const { layout, model } = await build(version, (p) => {
      const long = `${CASE}. `.repeat(8);
      yes(p, 'q35b', long);
      yes(p, 'q36', long);
      yes(p, 'q37', long);
      p.references[0] = { ...p.references[0]!, name: long, address: long, contact: long };
      p.work.items[0] = { ...p.work.items[0]!, agency: long, positionTitle: 'W'.repeat(400) };
      p.education[0] = { ...p.education[0]!, school: long, degree: long, honors: long };
      p.personal.birthPlace = long;
      p.personal.name.nameExtension = long;
    });
    for (const page of model.pages)
      for (const v of page.values) {
        const font = layout.fonts[v.font]!;
        const size = v.size ?? font.size;
        const lines = v.lines ?? [v.text];
        expect(lines.length * size * LINE_HEIGHT, v.ref).toBeLessThanOrEqual(v.h + 0.2);
        if (v.ref.includes('#')) continue;
        const room = roomFor(v, font.family === 'Arial Narrow');
        for (const line of lines)
          expect(textWidth(line, size, font.bold), `${v.ref}: ${line}`).toBeLessThanOrEqual(room);
      }
  });

  it('prints what does not fit in full on an attached sheet, numbered as on the form', async () => {
    const long = Array.from({ length: 80 }, (_, i) => `word${i}`).join(' ');
    const { layout, model, value } = await build(version, (p) => yes(p, 'q36', long));
    expect(value('C4', 'I25:L25').text).toMatch(/^word0 .*… \(see attached sheet, no\. 1\)$/);
    expect(model.attachments).toEqual([{ n: 1, item: 'Question 36', sheet: 'C4', text: long }]);
    expect(model.notes).toContainEqual({
      code: 'answerAttached',
      params: { n: 1, item: 'Question 36' },
      sheet: 'C4',
    });

    expect(layout.pages).toHaveLength(model.pages.length);
    const attached = model.pages.find((p) => p.sheet === 'Attached1')!;
    const text = attached.values.map((v) => v.text).join(' ');
    expect(text).toContain('1. Question 36 (page C4)');
    expect(text).toContain(long);
    expect(text).toMatch(/DELA CRUZ/);
    expect(text).toMatch(/Signature Date: /);
  });
});

it('continues the attached sheet on more pages when it needs them', async () => {
  const { layout, model } = await build('pds-2026', (p) => yes(p, 'q36', `${CASE}. `.repeat(200)));
  const pages = model.pages.filter((p) => p.sheet.startsWith('Attached'));
  expect(pages.length).toBeGreaterThan(1);
  const height = layout.pages.find((p) => p.sheet === 'Attached1')!.height;
  for (const v of pages.flatMap((p) => p.values)) expect(v.y + v.h).toBeLessThanOrEqual(height);
});

it('splits an email address only when it cannot fit whole', async () => {
  const { value } = await build('pds-2026', (p) => {
    p.references[0] = { ...p.references[0]!, contact: 'maria.santos@deped.gov.ph' };
  });
  expect(value('C4', 'G52:I52').lines).toEqual(['maria.santos@deped.gov.ph']);
});
