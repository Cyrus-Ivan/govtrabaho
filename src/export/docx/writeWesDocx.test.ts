// @vitest-environment node
import { XMLValidator } from 'fast-xml-parser';
import JSZip from 'jszip';
import { sampleProfile } from '@/test/sampleProfile';
import { writeWesDocx } from './writeWesDocx';

const IMAGE = { bytes: new Uint8Array([1, 2, 3]), type: 'png' as const, width: 300, height: 150 };

async function open(p = sampleProfile(), signature?: typeof IMAGE) {
  const zip = await JSZip.loadAsync(await writeWesDocx(p, signature));
  return { zip, document: await zip.file('word/document.xml')!.async('string') };
}

describe('writeWesDocx', () => {
  it('has the sheet’s wording and the applicant’s entries, and valid XML', async () => {
    const { zip, document } = await open();
    for (const text of [
      'WORK EXPERIENCE SHEET',
      'Supervising Administrative Officer',
      '1 March 2021 – Present',
      'Department of Education, Pasig City, Metro Manila',
      'Prepare reports on staffing for the division chief.',
      'JUANA SANTOS DELA CRUZ JR.',
      'Date: 20/12/2026',
    ])
      expect(document).toContain(text);
    for (const path of Object.keys(zip.files))
      if (/\.(xml|rels)$/.test(path))
        expect(XMLValidator.validate(await zip.file(path)!.async('string')), path).toBe(true);
  });

  it('keeps line breaks, and tabs after the bullets, as Word elements', async () => {
    const p = sampleProfile();
    p.wes.targetPosition = 'Officer\nSecond line';
    const { document } = await open(p);
    expect(document).toContain(
      '<w:t xml:space="preserve">Officer</w:t><w:br/><w:t xml:space="preserve">Second line</w:t>',
    );
    expect(document).toContain('<w:t xml:space="preserve">•</w:t><w:tab/>');
    expect(document).not.toMatch(/<w:t [^>]*>[^<]*[\t\n]/);
  });

  it('escapes answers', async () => {
    const p = sampleProfile();
    p.wes.targetPosition = 'Officer <A> & B';
    expect((await open(p)).document).toContain('Officer &lt;A&gt; &amp; B');
  });

  it('sizes the page to the chosen paper', async () => {
    const p = sampleProfile();
    p.meta.paper.size = { preset: 'a4' };
    expect((await open(p)).document).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
  });

  it('embeds the e-signature, except on the 2017 sheet', async () => {
    const signed = await open(sampleProfile(), IMAGE);
    expect(signed.zip.file('word/media/signature.png')).toBeTruthy();
    expect(signed.document).toContain('r:embed="rIdSignature"');
    expect(await signed.zip.file('[Content_Types].xml')!.async('string')).toContain('image/png');

    const p = sampleProfile();
    p.meta.wesVersion = 'wes-2017';
    const old = await open(p, IMAGE);
    expect(old.zip.file('word/media/signature.png')).toBeNull();
    expect(old.document).not.toContain('r:embed');
  });
});
