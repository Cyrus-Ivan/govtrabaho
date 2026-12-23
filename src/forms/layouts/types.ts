/**
 * A form version's printable layout, compiled from the official CSC workbook by
 * `tools/layout-compiler` (`npm run layouts`). All geometry is in points (1/72 in), measured from
 * the top-left of the sheet's print area, at 100% (the workbook's print scale is not applied).
 * The preview draws it now; the PDF, Excel, and Word writers will use it later (plan §5.4).
 */
export interface Layout {
  /** Layout format version; bump when this shape changes. */
  format: 1;
  version: string;
  /** SHA-256 (hex) of the workbook this was compiled from. */
  source: string;
  fonts: LayoutFont[];
  pages: LayoutPage[];
}

export interface LayoutFont {
  family: 'Arial' | 'Arial Narrow' | 'Arial Black' | 'Tahoma';
  /** Points. */
  size: number;
  bold?: true;
  italic?: true;
  underline?: true;
  /** CSS hex color; omitted for black. */
  color?: string;
}

export interface LayoutPage {
  /** Sheet name, e.g. "C1". */
  sheet: string;
  /** On a continuation sheet: the official page it was cut from (see `expandLayout`). */
  continuationOf?: string;
  width: number;
  height: number;
  /** The workbook's print scale for this sheet (0.7 = 70%). */
  printScale: number;
  /** Visible columns of the print area, left to right. */
  columns: Array<{ name: string; x: number; w: number }>;
  /** Visible rows of the print area, top to bottom. */
  rows: Array<{ n: number; y: number; h: number }>;
  /** Cells with text, fill, borders, or a non-default style (merged ranges as one cell). */
  cells: LayoutCell[];
  checkboxes: LayoutControl[];
  dropdowns: LayoutControl[];
  /** Drawing-layer text boxes and lines (form title, photo box). */
  shapes: LayoutShape[];
}

export interface LayoutShape {
  kind: 'box' | 'line';
  x: number;
  y: number;
  w: number;
  h: number;
  stroke?: LayoutBorder;
  /** Text box content, one entry per paragraph. */
  paragraphs?: Array<{
    align?: 'left' | 'center' | 'right';
    /** Font size of the paragraph (empty paragraphs still take up a line of this size). */
    size: number;
    runs: Array<{ text: string; font: number }>;
  }>;
  /** Inner padding of a text box in points: top, right, bottom, left. */
  inset?: [number, number, number, number];
  /** Text vertical anchor inside a box. */
  anchor?: 'top' | 'center' | 'bottom';
}

export interface LayoutCell {
  /** Top-left cell ("D10"); `to` is the bottom-right cell of a merged range. */
  ref: string;
  to?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  /** Rich text: runs with their own font (index into `fonts`). */
  runs?: Array<{ text: string; font: number }>;
  /** Index into `Layout.fonts`. */
  font: number;
  align?: {
    h?: 'left' | 'center' | 'right' | 'justify';
    v?: 'top' | 'center' | 'bottom';
    wrap?: true;
    shrink?: true;
    indent?: number;
  };
  fill?: string;
  border?: Partial<Record<'top' | 'right' | 'bottom' | 'left', LayoutBorder>>;
}

export interface LayoutBorder {
  /** Line width in points. */
  width: number;
  color?: string;
}

/** A form control (tick box or dropdown) from the workbook's VML drawing. */
export interface LayoutControl {
  /** VML shape id, e.g. "s1045"; the Excel writer uses it to find the control. */
  id: string;
  /** Label as printed, whitespace collapsed ("by birth"). Empty for dropdowns. */
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Label font size in points. */
  size: number;
}
