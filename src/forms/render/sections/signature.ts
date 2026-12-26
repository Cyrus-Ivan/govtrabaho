import type { LayoutPage } from '@/forms/layouts/types';
import type { PdsVersionId } from '@/forms/versions';
import { rangeRect, type RenderContext } from '../context';

/** Item 42 images: the photo and e-signature on page 4, and the signature on pages 1–3. */
export const SIGNATURE_CELLS = {
  /** Page 4 box above "Signature (Sign inside the box)"; the same cells in all versions. */
  page4: 'F60:I62',
  /** The SIGNATURE cell at the bottom of pages 1–3 (row 51 on C3 in 2017). */
  bottom: (version: PdsVersionId) =>
    [
      { sheet: 'C1', ref: 'D60:I60' },
      { sheet: 'C2', ref: 'D47:H47' },
      { sheet: 'C3', ref: version === 'pds-2017' ? 'C51:F51' : 'C50:F50' },
    ] as const,
};

/** Versions whose form says "wet signature/e-signature/digital certificate". */
export const ACCEPTS_E_SIGNATURE: Record<PdsVersionId, boolean> = {
  'pds-2026': true,
  'pds-2025': true,
  'pds-2017': false,
};

/**
 * The photo frame on page 4: the drawing-layer box holding the "passport-sized … picture"
 * instructions, above the PHOTO label. Inset by half its border so the border stays visible.
 */
export function photoBox(page: LayoutPage) {
  const shape = page.shapes.find(
    (s) =>
      s.kind === 'box' && s.paragraphs?.some((p) => p.runs.some((r) => /picture/i.test(r.text))),
  );
  if (!shape) return null;
  const inset = (shape.stroke?.width ?? 0) / 2;
  return {
    x: shape.x + inset,
    y: shape.y + inset,
    w: shape.w - 2 * inset,
    h: shape.h - 2 * inset,
  };
}

/** Keep a signature off the cell borders. */
const PAD = 1.5;
const padded = (r: { x: number; y: number; w: number; h: number }) => ({
  x: r.x + PAD,
  y: r.y + PAD,
  w: r.w - 2 * PAD,
  h: r.h - 2 * PAD,
});

export function renderSignature(ctx: RenderContext) {
  const { photoAssetId, signatureAssetId } = ctx.profile.declaration;
  const c4 = ctx.page('C4');
  if (c4) {
    const box = photoBox(c4);
    if (box) ctx.image('C4', box, photoAssetId, 'cover', 'photo');
    const sig = SIGNATURE_CELLS.page4;
    ctx.image('C4', padded(rangeRect(c4, sig)), signatureAssetId, 'contain', sig);
  }
  if (!ACCEPTS_E_SIGNATURE[ctx.version]) {
    if (signatureAssetId) ctx.note({ code: 'signByHand' });
    return;
  }
  for (const { sheet, ref } of SIGNATURE_CELLS.bottom(ctx.version)) {
    const page = ctx.page(sheet);
    if (page) ctx.image(sheet, padded(rangeRect(page, ref)), signatureAssetId, 'contain', ref);
    for (const extra of ctx.continuationsOf(sheet)) {
      const sliced = ctx.page(extra);
      if (sliced)
        ctx.image(extra, padded(rangeRect(sliced, ref)), signatureAssetId, 'contain', ref);
    }
  }
}
