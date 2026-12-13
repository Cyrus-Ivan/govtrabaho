/** Paper presets offered to the user (plan FR-5.5). Sizes in millimetres, portrait. */
export const PAPER_PRESETS = {
  long: {
    label: 'Long / Folio (8.5 × 13 in)',
    widthMm: 215.9,
    heightMm: 330.2,
    excelPaperSize: 14,
  },
  legal: { label: 'Legal (8.5 × 14 in)', widthMm: 215.9, heightMm: 355.6, excelPaperSize: 5 },
  a4: { label: 'A4 (210 × 297 mm)', widthMm: 210, heightMm: 297, excelPaperSize: 9 },
  letter: { label: 'Letter (8.5 × 11 in)', widthMm: 215.9, heightMm: 279.4, excelPaperSize: 1 },
} as const;

export const CUSTOM_PAPER_MIN_MM = 100;
export const CUSTOM_PAPER_MAX_MM = 500;

export type PaperPresetId = keyof typeof PAPER_PRESETS;
export type PaperSize =
  { preset: PaperPresetId } | { preset: 'custom'; widthMm: number; heightMm: number };
export interface PaperSettings {
  size: PaperSize;
  scaling: 'fit' | 'actual';
  margins: 'normal' | 'narrow';
}

/** Light runtime check (used for localStorage). The full Zod schema lives in schema.ts. */
export function isPaperSettings(value: unknown): value is PaperSettings {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  if (v.scaling !== 'fit' && v.scaling !== 'actual') return false;
  if (v.margins !== 'normal' && v.margins !== 'narrow') return false;
  const size = v.size as Record<string, unknown> | null;
  if (typeof size !== 'object' || size === null) return false;
  if (size.preset === 'custom') {
    const ok = (n: unknown) =>
      typeof n === 'number' && n >= CUSTOM_PAPER_MIN_MM && n <= CUSTOM_PAPER_MAX_MM;
    return ok(size.widthMm) && ok(size.heightMm);
  }
  return typeof size.preset === 'string' && size.preset in PAPER_PRESETS;
}

export const DEFAULT_PAPER: PaperSettings = {
  size: { preset: 'long' },
  scaling: 'fit',
  margins: 'normal',
};

/** Resolve any paper size to concrete millimetre dimensions. */
export function paperDimensionsMm(size: PaperSize): { widthMm: number; heightMm: number } {
  if (size.preset === 'custom') return { widthMm: size.widthMm, heightMm: size.heightMm };
  const { widthMm, heightMm } = PAPER_PRESETS[size.preset];
  return { widthMm, heightMm };
}

/** Excel has no arbitrary paper sizes; custom sizes fall back to the closest preset (fit-to-page). */
export function nearestExcelPaperSize(size: PaperSize): number {
  if (size.preset !== 'custom') return PAPER_PRESETS[size.preset].excelPaperSize;
  const area = size.widthMm * size.heightMm;
  let best: PaperPresetId = 'long';
  let bestDiff = Infinity;
  for (const id of Object.keys(PAPER_PRESETS) as PaperPresetId[]) {
    const p = PAPER_PRESETS[id];
    const diff = Math.abs(p.widthMm * p.heightMm - area);
    if (diff < bestDiff) {
      best = id;
      bestDiff = diff;
    }
  }
  return PAPER_PRESETS[best].excelPaperSize;
}
