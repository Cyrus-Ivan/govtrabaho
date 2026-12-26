/**
 * Where a value goes on the official form: a sheet and a cell or range. Ranges cover cells a value
 * spills across (Excel lets text flow into empty neighbours), e.g. the first name from D11 to K11.
 */
export interface Target {
  /** A page of the form (C1–C4) or a continuation sheet (C5, C8-2…). */
  sheet: string;
  ref: string;
  /** Alignment in the cell; answers are left-aligned and vertically centered by default. */
  h?: 'left' | 'center' | 'right';
  v?: 'top' | 'center' | 'bottom';
  /** For the Excel export: use this cell's style (some input cells are tiny in the template). */
  fontFrom?: string;
  /** For the Excel export: another cell's style, where the template's rows differ. */
  styleFrom?: string;
  /** Fewer lines than would fit by height, where printed text or a rule is in the way. */
  maxLines?: number;
  /** The question's number, where the section's name would be too vague on an attached sheet. */
  item?: string;
}

type Extra = Omit<Target, 'sheet' | 'ref'>;

/** Target helpers per page: `on.C1('D10:N10')`. */
export const on = {
  C1: (ref: string, extra: Extra = {}): Target => ({ sheet: 'C1', ref, ...extra }),
  C2: (ref: string, extra: Extra = {}): Target => ({ sheet: 'C2', ref, ...extra }),
  C3: (ref: string, extra: Extra = {}): Target => ({ sheet: 'C3', ref, ...extra }),
  C4: (ref: string, extra: Extra = {}): Target => ({ sheet: 'C4', ref, ...extra }),
};
