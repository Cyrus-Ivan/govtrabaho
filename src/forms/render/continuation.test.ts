import { emptyEducation } from '@/forms/education';
import { emptyEligibility } from '@/forms/eligibility';
import { loadLayout } from '@/forms/layouts';
import { emptyLearning } from '@/forms/learning';
import { PDS_VERSIONS } from '@/forms/versions';
import { emptyVoluntary } from '@/forms/voluntary';
import { emptyWork } from '@/forms/work';
import { sampleProfile } from '@/test/sampleProfile';
import { continuationPages, expandLayout } from './continuation';
import { toRenderModel } from './model';

const many = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i));

const jobs = (n: number) =>
  many(n, (i) => ({
    ...emptyWork(`j${i}`),
    from: '2010-01-01',
    positionTitle: `Job ${i + 1}`,
    agency: 'Agency',
  }));

/** Everything placed on a sheet, by cell. */
function valuesOn(model: ReturnType<typeof toRenderModel>, sheet: string) {
  const page = model.pages.find((p) => p.sheet === sheet);
  return Object.fromEntries((page?.values ?? []).map((v) => [v.ref, v.text]));
}

describe.each(PDS_VERSIONS)('continuation sheets on %s', (version) => {
  const profile = () => {
    const p = sampleProfile();
    p.meta.pdsVersion = version;
    return p;
  };

  it('adds nothing when everything fits on the official pages', async () => {
    const layout = await loadLayout(version);
    expect(expandLayout(profile(), layout)).toBe(layout);
  });

  it('prints every entry of every list, in order', async () => {
    const p = profile();
    p.family.children.items = many(13, (i) => ({
      id: `c${i}`,
      fullName: `Child ${i + 1}`,
      birthDate: '',
    }));
    p.education.push(
      { ...emptyEducation('e1', 'college'), school: 'First University' },
      { ...emptyEducation('e2', 'college'), school: 'Second University' },
    );
    p.eligibility.items = many(8, (i) => ({
      ...emptyEligibility(`el${i}`),
      name: `Exam ${i + 1}`,
    }));
    p.work.items = jobs(29);
    p.voluntary.items = many(8, (i) => ({
      ...emptyVoluntary(`v${i}`),
      organization: `Org ${i + 1}`,
    }));
    p.learning.items = many(22, (i) => ({ ...emptyLearning(`l${i}`), title: `Course ${i + 1}` }));
    p.other.skills = many(8, (i) => `Skill ${i + 1}`);
    // Not printed, so it needs no sheet.
    p.other.memberships = many(20, (i) => `Club ${i + 1}`);
    p.other.na.memberships = true;

    const layout = expandLayout(p, await loadLayout(version));
    expect(layout.pages.map((x) => x.sheet)).toEqual([
      'C1',
      'C2',
      'C3',
      'C4',
      'C5',
      'C6',
      'C7',
      'C8',
      'C9',
      'C10',
      'C11',
    ]);
    const model = toRenderModel(p, layout);
    const texts = (sheet: string) => Object.values(valuesOn(model, sheet));
    expect(texts('C5')).toContain('Child 13');
    expect(texts('C6')).toContain('Second University');
    expect(texts('C7')).toContain('Exam 8');
    expect(texts('C8')).toContain('Job 29');
    expect(texts('C9')).toContain('Org 8');
    expect(texts('C10')).toContain('Course 22');
    expect(texts('C11')).toContain('Skill 8');
    expect(texts('C2')).toContain('Job 28');
    expect(texts('C2')).not.toContain('Job 29');
  });

  it('uses more sheets when one is not enough, and keeps the table, name, date and signature', async () => {
    const p = profile();
    p.work.items = jobs(60);
    p.declaration.signatureAssetId = 'sig';
    const layout = expandLayout(p, await loadLayout(version));
    expect(layout.pages.map((x) => x.sheet)).toEqual(['C1', 'C2', 'C3', 'C4', 'C8', 'C8-2']);

    const sheet = layout.pages.at(-1)!;
    expect(sheet.continuationOf).toBe('C2');
    const text = sheet.cells.map((c) => c.text ?? '').join(' ');
    expect(text).toContain('CONTINUATION SHEET C8-2');
    expect(text).toContain('WORK EXPERIENCE');
    expect(text).toContain('POSITION TITLE');
    expect(text).toContain('SIGNATURE');
    expect(text).not.toContain('CIVIL SERVICE ELIGIBILITY');

    const model = toRenderModel(p, layout);
    const last = valuesOn(model, 'C8-2');
    expect(Object.values(last)).toContain('Job 60');
    expect(Object.values(last)).toContain('JUANA SANTOS DELA CRUZ JR.');
    expect(Object.values(last).some((t) => t.includes('2026'))).toBe(true);
    const images = model.pages.at(-1)!.images;
    expect(images.length).toBe(version === 'pds-2017' ? 0 : 1);
  });

  it('keeps rows inside the page, with the children table cut from its shared rows', async () => {
    const p = profile();
    p.family.children.items = many(13, (i) => ({ id: `c${i}`, fullName: `C${i}`, birthDate: '' }));
    const layout = expandLayout(p, await loadLayout(version));
    const sheet = layout.pages.find((x) => x.sheet === 'C5')!;
    const text = sheet.cells.map((c) => c.text ?? '').join(' ');
    expect(text).toContain('NAME of CHILDREN');
    expect(text).not.toContain('SPOUSE');
    expect(text).not.toContain('OCCUPATION');
    for (const c of sheet.cells) expect(c.y + c.h).toBeLessThanOrEqual(sheet.height + 1);
  });
});

describe('continuationPages', () => {
  it('needs none for sections marked not applicable, whatever they still hold', () => {
    const p = sampleProfile();
    p.work.items = jobs(40);
    expect(continuationPages(p).C8).toBe(1);
    p.work.na = true;
    expect(continuationPages(p).C8).toBe(0);
  });

  it('does not count rows left empty', () => {
    const p = sampleProfile();
    p.work.items = [...jobs(28), emptyWork('blank')];
    expect(continuationPages(p).C8).toBe(0);
  });
});
