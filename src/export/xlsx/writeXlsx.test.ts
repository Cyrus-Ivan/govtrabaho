// @vitest-environment node
import { readFileSync } from 'node:fs';
import { XMLValidator } from 'fast-xml-parser';
import JSZip from 'jszip';
import { loadLayout } from '@/forms/layouts';
import { toRenderModel } from '@/forms/render/model';
import { buildPds } from '@/forms/render/pds';
import { PDS_VERSIONS, type PdsVersionId } from '@/forms/versions';
import { emptyWork } from '@/forms/work';
import { sampleProfile } from '@/test/sampleProfile';
import { writeXlsx } from './writeXlsx';

// The writer only stores the bytes, so they need not be a real image.
const IMAGE = { bytes: new Uint8Array([1, 2, 3]), type: 'png' as const, width: 300, height: 150 };

async function build(
  version: PdsVersionId,
  edit: (p: ReturnType<typeof sampleProfile>) => void = () => {},
) {
  const p = sampleProfile();
  p.meta.pdsVersion = version;
  p.meta.uppercase = false;
  edit(p);
  const { layout, model } = buildPds(p, await loadLayout(version));
  const bytes = await writeXlsx({
    template: new Uint8Array(readFileSync(`templates/${version}.xlsx`)),
    version,
    layout,
    model,
    applicant: 'JUANA DELA CRUZ',
    paper: p.meta.paper,
    images: { sig: IMAGE, photo: IMAGE },
    country: p.personal.citizenship.type === 'dual' ? p.personal.citizenship.country : undefined,
  });
  const zip = await JSZip.loadAsync(bytes);
  const read = (path: string) => zip.file(path)!.async('string');
  /** The text of an inline-string cell. */
  const cell = async (sheet: string, ref: string) =>
    new RegExp(`<c r="${ref}"[^>]*t="inlineStr"[^>]*><is><t[^>]*>([^<]*)</t>`).exec(
      await read(sheet),
    )?.[1];
  return { zip, read, cell, layout };
}

const many = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    ...emptyWork(`j${i}`),
    from: '2010-01-01',
    positionTitle: `Job ${i + 1}`,
    agency: 'Agency',
  }));

describe.each(PDS_VERSIONS)('writeXlsx on %s', (version) => {
  it('fills cells, keeping their styles', async () => {
    const { read, cell } = await build(version);
    const c1 = 'xl/worksheets/sheet1.xml';
    expect(await cell(c1, 'D10')).toBe('Dela Cruz');
    expect(await cell(c1, 'D11')).toBe('Juana');
    const template = await (
      await JSZip.loadAsync(readFileSync(`templates/${version}.xlsx`))
    )
      .file(c1)!
      .async('string');
    const style = (xml: string) => /<c r="D10"[^>]*\bs="(\d+)"/.exec(xml)?.[1];
    expect(style(await read(c1))).toBe(style(template));
  });

  it('writes answers in capital letters when the document says so', async () => {
    const { cell } = await build(version, (p) => void (p.meta.uppercase = true));
    const c1 = 'xl/worksheets/sheet1.xml';
    expect(await cell(c1, 'D10')).toBe('DELA CRUZ');
    expect(await cell(c1, 'I34')).toBe('juana@example.com');
  });

  it('keeps a printed label in a cell shared with the answer', async () => {
    const { cell } = await build(version);
    expect(await cell('xl/worksheets/sheet1.xml', 'L11')).toMatch(/^NAME EXTENSION.*Jr\.$/);
  });

  it('sizes a long answer to fit, and puts the full text of a cut one on its own sheet', async () => {
    const long = Array.from({ length: 80 }, (_, i) => `word${i}`).join(' ');
    const { read, cell } = await build(version, (p) => {
      p.work.items[0]!.agency =
        'Department of Information and Communications Technology, Region IV-A';
      p.questions.q36 = { ...p.questions.q36!, answer: true, details: long };
    });
    const c2 = await read('xl/worksheets/sheet2.xml');
    const style = Number(/<c r="G18"[^>]*\bs="(\d+)"/.exec(c2)![1]);
    const styles = await read('xl/styles.xml');
    const xfs = /<cellXfs count="(\d+)">([\s\S]*?)<\/cellXfs>/.exec(styles)!;
    const xf = xfs[2]!.match(/<xf\b[^>]*?\/>|<xf\b[^>]*>[\s\S]*?<\/xf>/g)!;
    expect(xf).toHaveLength(Number(xfs[1]));
    expect(xf[style]).toContain('wrapText="1"');
    const fonts = /<fonts count="(\d+)"[^>]*>([\s\S]*?)<\/fonts>/.exec(styles)!;
    const font = fonts[2]!.match(/<font>[\s\S]*?<\/font>|<font\/>/g)!;
    expect(font).toHaveLength(Number(fonts[1]));
    expect(font[Number(/fontId="(\d+)"/.exec(xf[style]!)![1])]).toMatch(/<sz val="[6-9](\.5)?"\/>/);

    expect(await cell('xl/worksheets/sheet4.xml', 'I25')).toMatch(/see attached sheet, no\. 1/);
    const attached = await read('xl/worksheets/govtrabaho-attached.xml');
    const text = [...attached.matchAll(/<t [^>]*>([^<]*)/g)].map((m) => m[1]).join(' ');
    expect(text).toContain('Question 36');
    expect(text).toContain(long);
    expect(await read('xl/workbook.xml')).toContain('name="Attached"');
  });

  it('writes an answer after its label when the label’s cell covers the answer’s', async () => {
    const { cell } = await build(version, (p) => {
      p.questions.q35b = { ...p.questions.q35b!, answer: true, details: 'Theft, dismissed' };
    });
    expect(await cell('xl/worksheets/sheet4.xml', 'G19')).toMatch(
      /If YES, give details: Theft, dismissed$/,
    );
  });

  it('ticks the matching controls, and every ticked box finds its control', async () => {
    const { zip, read, layout } = await build(version);
    const model = toRenderModel(
      (() => {
        const p = sampleProfile();
        p.meta.pdsVersion = version;
        return p;
      })(),
      layout,
    );
    const ticked = model.pages.reduce((n, p) => n + p.checked.length, 0);
    const files = Object.keys(zip.files).filter((f) => /^xl\/ctrlProps\/.+/.test(f));
    let checked = 0;
    for (const f of files) if ((await read(f)).includes('checked="Checked"')) checked++;
    expect(ticked).toBeGreaterThan(5);
    expect(checked).toBe(ticked);
    const vml = await Promise.all(
      Object.keys(zip.files)
        .filter((f) => f.endsWith('.vml'))
        .map(read),
    );
    expect(vml.join('').match(/<x:Checked>1<\/x:Checked>/g)).toHaveLength(ticked);
  });

  it('selects the country in its dropdown and writes it in words', async () => {
    const { zip, read, cell } = await build(version);
    const files = Object.keys(zip.files).filter((f) => /^xl\/ctrlProps\/.+/.test(f));
    const contents = await Promise.all(files.map(read));
    const drop = contents.find((x) => x.includes('objectType="Drop"'))!;
    const sel = Number(/\bsel="(\d+)"/.exec(drop)?.[1]);
    const c1 = await read('xl/worksheets/sheet1.xml');
    const strings = await read('xl/sharedStrings.xml');
    const si = [...strings.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
      [...m[1]!.matchAll(/<t\b[^>]*>([^<]*)<\/t>/g)].map((t) => t[1]).join(''),
    );
    const first = Number(/FmlaRange|fmlaRange="Q(\d+)/.exec(drop)?.[1] ?? 11);
    const picked = new RegExp(`<c r="Q${first + sel - 1}"[^>]*><v>(\\d+)</v>`).exec(c1)?.[1];
    expect(si[Number(picked)]?.trim()).toBe('Canada');
    expect(await cell('xl/worksheets/sheet1.xml', 'L15')).toContain('Canada');
    const upper = await build(version, (p) => void (p.personal.citizenship.country = 'CANADA'));
    const picks = await Promise.all(files.map(upper.read));
    expect(picks.find((x) => x.includes('objectType="Drop"'))).toBe(drop);
  });

  it('merges answer ranges the template leaves unmerged on some rows', async () => {
    const { read } = await build(version, (p) => {
      p.learning.items = Array.from({ length: 21 }, (_, i) => ({
        ...p.learning.items[0]!,
        id: `l${i}`,
        title: `Course ${i}`,
      }));
    });
    const c3 = await read('xl/worksheets/sheet3.xml');
    const merges = [...c3.matchAll(/<mergeCell ref="([^"]+)"/g)].map((m) => m[1]!);
    const first = version === 'pds-2017' ? 19 : 18;
    for (let r = first; r < first + 21; r++) expect(merges).toContain(`A${r}:D${r}`);
    expect(new Set(merges).size).toBe(merges.length);
    expect(Number(/<mergeCells count="(\d+)"/.exec(c3)?.[1])).toBe(merges.length);
  });

  it('applies the chosen paper to every printed sheet', async () => {
    const { read } = await build(version, (p) => {
      p.meta.paper.size = { preset: 'a4' };
    });
    for (const n of [1, 2, 3, 4]) {
      const xml = await read(`xl/worksheets/sheet${n}.xml`);
      const own = xml.slice(xml.lastIndexOf('<pageSetup'));
      expect(own).toMatch(/^<pageSetup paperSize="9" fitToWidth="1" fitToHeight="1"/);
      expect(xml).toMatch(/<pageSetUpPr[^>]*fitToPage="1"/);
    }
  });

  it('adds continuation sheets as clean copies, after the official sheets', async () => {
    const { zip, read, cell } = await build(version, (p) => {
      p.work.items = many(60);
    });
    const workbook = await read('xl/workbook.xml');
    const names = [...workbook.matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => m[1]);
    expect(names).toEqual(['C1', 'C2', 'C3', 'C4', 'Lookup', 'C8', 'C8-2']);
    expect(workbook).toContain(`localSheetId="5">'C8'!$A$13:`);
    expect(workbook).toContain(`localSheetId="6">'C8-2'!$A$13:`);

    const path = 'xl/worksheets/govtrabaho-c8-2.xml';
    expect(zip.file(path)).toBeTruthy();
    const xml = await read(path);
    // Nothing may point at parts the copy does not have, or repeat ids that must be unique.
    expect(xml).not.toMatch(/r:id=|codeName=|<controls>|<customSheetViews>/);
    expect(await read('[Content_Types].xml')).toContain('/xl/worksheets/govtrabaho-c8-2.xml');
    expect(await cell(path, 'D18')).toBe('Job 57');
    expect(await cell(path, 'A13')).toMatch(/WORK EXPERIENCE.*C8-2.*JUANA SANTOS DELA CRUZ JR\./);
    // Rows outside the table are hidden (eligibility above it is not in the print area).
    expect(/<row r="46"[^>]*hidden="1"/.test(xml)).toBe(true);
    expect(/<row r="18"[^>]*hidden/.test(xml)).toBe(false);
    expect(/<row r="47"[^>]*hidden/.test(xml)).toBe(false);
  });

  it('adds the photo and e-signature as pictures on their sheets', async () => {
    const { zip, read } = await build(version, (p) => {
      p.declaration.signatureAssetId = 'sig';
      p.declaration.photoAssetId = 'photo';
    });
    expect(Object.keys(zip.files).filter((f) => /^xl\/media\/.+/.test(f))).toHaveLength(2);
    expect(await read('[Content_Types].xml')).toContain('Extension="png"');
    const drawings = Object.keys(zip.files).filter((f) => /^xl\/drawings\/[^/]*\.xml$/.test(f));
    const pictures = (await Promise.all(drawings.map(read))).join('').match(/<xdr:pic>/g);
    // Photo + page 4 signature, plus the signature at the foot of pages 1–3 where allowed.
    expect(pictures).toHaveLength(version === 'pds-2017' ? 2 : 5);
    if (version !== 'pds-2017') {
      const c2 = await read('xl/worksheets/sheet2.xml');
      const at = c2.indexOf('<drawing ');
      expect(at).toBeGreaterThan(c2.lastIndexOf('<pageSetup'));
    }
  });

  it('leaves out the hint in a signature cell once it is signed', async () => {
    const signed = await build(version, (p) => void (p.declaration.signatureAssetId = 'sig'));
    const c1 = 'xl/worksheets/sheet1.xml';
    expect(await signed.cell(c1, 'D60')).toBe(version === 'pds-2017' ? undefined : '');
    // Not signed: the official text stays.
    expect(await (await build(version)).cell(c1, 'D60')).toBeUndefined();
  });

  it('writes well-formed XML in every part it touches, and escapes answers', async () => {
    const { zip, read, cell } = await build(version, (p) => {
      p.personal.name.surname = 'Dela <Cruz> & "Sons"\u0007';
      p.work.items = many(30);
      p.declaration.signatureAssetId = 'sig';
    });
    expect(await cell('xl/worksheets/sheet1.xml', 'D10')).toBe(
      'Dela &lt;Cruz&gt; &amp; &quot;Sons&quot;',
    );
    for (const path of Object.keys(zip.files)) {
      if (!/\.(xml|rels)$/.test(path)) continue;
      expect(XMLValidator.validate(await read(path)), path).toBe(true);
    }
  });
});
