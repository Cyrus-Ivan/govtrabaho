/**
 * Where a value goes on the official form: a sheet and a cell or range. Ranges cover cells a value
 * spills across (Excel lets text flow into empty neighbours), e.g. the first name from D11 to K11.
 */
export interface Target {
  sheet: 'C1' | 'C2' | 'C3' | 'C4';
  ref: string;
  /** Override the cell's alignment, e.g. for cells that also hold a printed label. */
  h?: 'left' | 'center' | 'right';
  v?: 'top' | 'center' | 'bottom';
  /** Use another cell's font (some input cells are styled tiny in the template). */
  fontFrom?: string;
}

type Extra = Omit<Target, 'sheet' | 'ref'>;

/** Target helpers per page: `on.C1('D10:N10')`. */
export const on = {
  C1: (ref: string, extra: Extra = {}): Target => ({ sheet: 'C1', ref, ...extra }),
  C2: (ref: string, extra: Extra = {}): Target => ({ sheet: 'C2', ref, ...extra }),
  C3: (ref: string, extra: Extra = {}): Target => ({ sheet: 'C3', ref, ...extra }),
  C4: (ref: string, extra: Extra = {}): Target => ({ sheet: 'C4', ref, ...extra }),
};
