// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Layout, LayoutPage } from '../../src/forms/layouts/types.ts';
import { buildLayoutJson, VERSIONS } from './cli.ts';
import { columnName, columnNumber, columnWidthPt, parseRef } from './compile.ts';

const root = new URL('../../', import.meta.url);
const committed = async (v: string) =>
  JSON.parse(await readFile(new URL(`src/forms/layouts/${v}.json`, root), 'utf8')) as Layout;
const page = (l: Layout, sheet: string) => l.pages.find((p) => p.sheet === sheet)!;
const cell = (p: LayoutPage, ref: string) => p.cells.find((c) => c.ref === ref);

describe('unit conversions', () => {
  it('converts Excel column widths to points like Excel does (Arial 10)', () => {
    expect(columnWidthPt(13.5703125)).toBe(71.25); // 95 px
    expect(columnWidthPt(9.28515625)).toBe(48.75); // 65 px
  });

  it('converts column names and references', () => {
    expect(columnNumber('A')).toBe(1);
    expect(columnNumber('N')).toBe(14);
    expect(columnNumber('AB')).toBe(28);
    expect(columnName(28)).toBe('AB');
    expect(parseRef('$D$10')).toEqual({ col: 4, row: 10 });
  });
});

describe('committed layouts', () => {
  it('match the templates listed in SHA256SUMS', async () => {
    const sums = await readFile(new URL('templates/SHA256SUMS', root), 'utf8');
    for (const v of VERSIONS) {
      const data = await readFile(new URL(`templates/${v}.xlsx`, root));
      const hash = createHash('sha256').update(data).digest('hex');
      expect(sums).toContain(`${hash}  ${v}.xlsx`);
      expect((await committed(v)).source).toBe(hash);
    }
  });

  it.each(VERSIONS)('are up to date for %s (run `npm run layouts`)', async (v) => {
    const fresh = await buildLayoutJson(v);
    const current = await readFile(new URL(`src/forms/layouts/${v}.json`, root), 'utf8');
    expect(fresh === current).toBe(true);
  });
});

describe.each(VERSIONS)('%s layout', (v) => {
  let layout: Layout;
  beforeAll(async () => {
    layout = await committed(v);
  });

  it('has the four printed pages', () => {
    expect(layout.pages.map((p) => p.sheet)).toEqual(['C1', 'C2', 'C3', 'C4']);
  });

  it('drops the hidden country-list columns on page 1', () => {
    const names = page(layout, 'C1').columns.map((c) => c.name);
    expect(names).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N']);
  });

  it('places the page-1 tick boxes and the country dropdown', () => {
    const c1 = page(layout, 'C1');
    expect(c1.checkboxes.map((c) => c.label).sort()).toEqual(
      [
        'Dual Citizenship',
        'Female',
        'Filipino',
        'Male',
        'Married',
        'Other/s:',
        'Separated',
        'Single',
        'Widowed',
        'by birth',
        'by naturalization',
      ].sort(),
    );
    expect(c1.dropdowns).toHaveLength(1);
    expect(page(layout, 'C4').checkboxes).toHaveLength(24);
  });

  it('keeps the input cells for Sections I and II', () => {
    const c1 = page(layout, 'C1');
    expect(cell(c1, 'D10')).toMatchObject({ to: 'N10' }); // surname
    for (let r = 37; r <= 48; r++) {
      expect(cell(c1, `I${r}`)).toMatchObject({ to: `L${r}` }); // child name
      expect(cell(c1, `M${r}`)).toMatchObject({ to: `N${r}` }); // child birth date
    }
    expect(cell(c1, 'A9')?.text).toBe('I. PERSONAL INFORMATION');
  });

  it('keeps every cell inside its page', () => {
    for (const p of layout.pages) {
      for (const c of p.cells) {
        expect(c.x + c.w).toBeLessThanOrEqual(p.width + 0.01);
        expect(c.y + c.h).toBeLessThanOrEqual(p.height + 0.01);
      }
    }
  });
});

it('matches the proportions of the Excel-printed 2025 form (within 1%)', async () => {
  // Height ÷ width of each page, measured on templates/official/pds-2025/*.pdf (printed by Excel).
  const excel = { C1: 1.505, C2: 1.772, C3: 1.493, C4: 1.524 };
  const layout = await committed('pds-2025');
  for (const [sheet, ratio] of Object.entries(excel)) {
    const p = page(layout, sheet);
    expect(Math.abs(p.height / p.width / ratio - 1)).toBeLessThan(0.01);
  }
});

it('gives every form control an id (used by the Excel writer)', async () => {
  for (const v of VERSIONS) {
    const controls = (await committed(v)).pages.flatMap((p) => [...p.checkboxes, ...p.dropdowns]);
    expect(controls.every((c) => /^s\d+$/.test(c.id))).toBe(true);
    expect(new Set(controls.map((c) => c.id)).size).toBe(controls.length);
  }
});

it('clamps control anchors to their cell like Excel (2025 item 34 "NO" boxes)', async () => {
  const c4 = page(await committed('pds-2025'), 'C4');
  const no = c4.checkboxes.filter((b) => b.label === 'NO').sort((a, b) => a.y - b.y);
  // Item 34's boxes are anchored past the end of a narrow column; they line up with item 35's.
  expect(Math.abs(no[0]!.x - no[2]!.x)).toBeLessThan(5);
});

it('2017 merges the mother’s maiden name cell differently from 2025/2026', async () => {
  const c1 = (v: string) => committed(v).then((l) => page(l, 'C1'));
  expect(cell(await c1('pds-2017'), 'D46')).toMatchObject({ to: 'H46' });
  expect(cell(await c1('pds-2026'), 'B46')).toMatchObject({ to: 'H46' });
});
