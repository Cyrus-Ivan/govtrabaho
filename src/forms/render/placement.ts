import type { LayoutPage } from '@/forms/layouts/types';
import { paperDimensionsMm, type PaperSettings } from '@/model/paper';

const MM_TO_PT = 72 / 25.4;

/** Page margins in points (plan FR-5.5). */
export const MARGINS_PT = { normal: 0.4 * 72, narrow: 0.2 * 72 } as const;

export interface Placement {
  /** Paper size in points. */
  paperWidth: number;
  paperHeight: number;
  /** Where the form's top-left corner goes on the paper, in points. */
  x: number;
  y: number;
  /** Form points → paper points. */
  scale: number;
  /** True when "actual size" does not fit and the form is cut off at the paper edge. */
  clipped: boolean;
}

/**
 * Place a form page on the user's paper. "fit" scales the page to the printable area; "actual"
 * uses the official workbook's own print scale. Pages are centred horizontally and top-aligned,
 * like Excel's "center on page horizontally". Shared by the preview, printing and the PDF writer.
 */
export function placePage(page: LayoutPage, paper: PaperSettings): Placement {
  const { widthMm, heightMm } = paperDimensionsMm(paper.size);
  const paperWidth = widthMm * MM_TO_PT;
  const paperHeight = heightMm * MM_TO_PT;
  const margin = MARGINS_PT[paper.margins];
  const areaW = paperWidth - 2 * margin;
  const areaH = paperHeight - 2 * margin;
  const fit = Math.min(areaW / page.width, areaH / page.height);
  const scale = paper.scaling === 'fit' ? fit : page.printScale;
  const w = page.width * scale;
  return {
    paperWidth,
    paperHeight,
    x: margin + Math.max(0, (areaW - w) / 2),
    y: margin,
    scale,
    clipped: scale > fit + 1e-6,
  };
}
