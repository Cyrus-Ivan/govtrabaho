import layout2017 from '@/forms/layouts/pds-2017.json';
import layout2025 from '@/forms/layouts/pds-2025.json';
import layout2026 from '@/forms/layouts/pds-2026.json';
import type { Layout } from '@/forms/layouts/types';
import type { PdsVersionId } from '@/forms/versions';
import { buildPds } from './pds';
import { createEmptyProfile } from '@/model/profile';
import { rangeRect, toRenderModel } from './model';
import { photoBox } from './sections/signature';

const LAYOUTS: Record<PdsVersionId, Layout> = {
  'pds-2026': layout2026 as Layout,
  'pds-2025': layout2025 as Layout,
  'pds-2017': layout2017 as Layout,
};

function model(version: PdsVersionId, photo: string | null, signature: string | null) {
  const p = createEmptyProfile();
  p.meta.pdsVersion = version;
  p.declaration.photoAssetId = photo;
  p.declaration.signatureAssetId = signature;
  return toRenderModel(p, LAYOUTS[version]);
}

describe('photo and e-signature placement', () => {
  it('places nothing without images', () => {
    for (const version of Object.keys(LAYOUTS) as PdsVersionId[])
      expect(model(version, null, null).pages.flatMap((p) => p.images)).toEqual([]);
  });

  it.each(Object.keys(LAYOUTS) as PdsVersionId[])(
    '%s: photo fills the photo box on page 4, signature fits the signature box',
    (version) => {
      const layout = LAYOUTS[version];
      const c4 = layout.pages[3]!;
      const images = model(version, 'photo-1', 'sig-1').pages[3]!.images;
      const photo = images.find((i) => i.ref === 'photo')!;
      expect(photo).toMatchObject({ assetId: 'photo-1', fit: 'cover' });

      // The photo frame is the drawing-layer box just above the PHOTO label (K56).
      const label = c4.cells.find((c) => c.text === 'PHOTO')!;
      expect(label.ref).toBe('K56');
      expect(photo.y + photo.h).toBeLessThanOrEqual(label.y);
      expect(photo.y + photo.h).toBeGreaterThan(label.y - 15);
      expect(photo.x).toBeGreaterThanOrEqual(label.x - 5);
      expect(photo.x + photo.w).toBeLessThanOrEqual(label.x + label.w + 5);
      expect(photo.h).toBeGreaterThan(photo.w); // portrait
      expect(photo).toMatchObject(photoBox(c4)!);

      // Signature inside F60:I62, right above "Signature (Sign inside the box)".
      const sig = images.find((i) => i.ref === 'F60:I62')!;
      expect(sig).toMatchObject({ assetId: 'sig-1', fit: 'contain' });
      const box = rangeRect(c4, 'F60:I62');
      expect(sig.x).toBeGreaterThan(box.x);
      expect(sig.x + sig.w).toBeLessThan(box.x + box.w);
      const caption = c4.cells.find((c) => c.text?.startsWith('Signature (Sign inside'))!;
      expect(caption.ref).toBe('F63');
      expect(sig.y + sig.h).toBeLessThanOrEqual(caption.y);
    },
  );

  it.each([
    ['pds-2026', 'C50:F50'],
    ['pds-2025', 'C50:F50'],
  ] as const)('%s: also signs pages 1–3 next to SIGNATURE', (version, c3) => {
    const m = model(version, null, 'sig-1');
    const layout = LAYOUTS[version];
    const expected = [
      ['C1', 'D60:I60', 'A60'],
      ['C2', 'D47:H47', 'A47'],
      ['C3', c3, c3.replace(/^C(\d+).*/, 'A$1')],
    ] as const;
    expected.forEach(([sheet, ref, labelRef], i) => {
      const page = layout.pages[i]!;
      expect(page.sheet).toBe(sheet);
      const label = page.cells.find((c) => c.ref === labelRef)!;
      expect(label.text).toBe('SIGNATURE');
      const img = m.pages[i]!.images;
      expect(img).toHaveLength(1);
      expect(img[0]).toMatchObject({ ref, assetId: 'sig-1', fit: 'contain' });
      // Same row as the label, to its right.
      expect(img[0]!.x).toBeGreaterThanOrEqual(label.x + label.w);
      expect(img[0]!.y).toBeGreaterThanOrEqual(label.y);
      expect(img[0]!.y + img[0]!.h).toBeLessThanOrEqual(label.y + label.h);
    });
    // No photo: page 4 has only the signature.
    expect(m.pages[3]!.images.map((i) => i.ref)).toEqual(['F60:I62']);
  });

  it('removes the "wet signature" hint only where the e-signature goes', () => {
    const p = createEmptyProfile();
    p.meta.pdsVersion = 'pds-2026';
    const hints = () =>
      buildPds(p, LAYOUTS['pds-2026']).layout.pages.flatMap((page) =>
        page.cells.filter((c) => /wet signature/.test(c.text ?? '')).map((c) => c.ref),
      );
    expect(hints()).toEqual(['D60', 'D47', 'C50', 'F60', 'E68']);
    p.declaration.signatureAssetId = 'sig-1';
    // The notary signs by hand.
    expect(hints()).toEqual(['E68']);
  });

  it('2017 expects a wet signature on pages 1–3, so only page 4 gets the e-signature', () => {
    const m = model('pds-2017', 'photo-1', 'sig-1');
    expect(m.pages.map((p) => p.images.length)).toEqual([0, 0, 0, 2]);
    expect(m.notes).toContainEqual({ code: 'signByHand' });
    expect(model('pds-2017', 'photo-1', null).notes).toEqual([]);
  });
});
