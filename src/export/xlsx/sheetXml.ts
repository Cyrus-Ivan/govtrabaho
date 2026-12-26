/**
 * Small editor for a worksheet's `<sheetData>`. The official workbooks carry form controls and VML
 * that spreadsheet libraries drop on a round trip, so the XML is patched in place (plan §5.4): only
 * the rows and cells that change are rewritten and everything else in the file is left as it is.
 */

interface Cell {
  column: number;
  ref: string;
  attrs: string;
  inner: string | null;
}

interface Row {
  n: number;
  attrs: string;
  cells: Cell[];
}

/** Characters XML 1.0 cannot hold, even escaped. */
// eslint-disable-next-line no-control-regex -- these are the characters being removed
const INVALID_XML = /[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g;

export const escapeXml = (s: string) =>
  s
    .replace(INVALID_XML, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Column letters to a 1-based index: A → 1, AA → 27. */
export function columnIndex(letters: string): number {
  let n = 0;
  for (const ch of letters) n = n * 26 + ch.charCodeAt(0) - 64;
  return n;
}

export function splitRef(ref: string): { column: string; row: number } {
  const m = /^([A-Z]+)(\d+)$/.exec(ref);
  if (!m) throw new Error(`Bad cell reference ${ref}`);
  return { column: m[1]!, row: Number(m[2]) };
}

const attr = (attrs: string, name: string) =>
  new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)?.[1] ?? null;

export class SheetXml {
  private readonly before: string;
  private readonly after: string;
  private readonly rows: Row[] = [];

  constructor(xml: string) {
    const open = /<sheetData\s*>/.exec(xml);
    const close = xml.lastIndexOf('</sheetData>');
    if (!open || close < 0) throw new Error('Worksheet has no sheet data');
    this.before = xml.slice(0, open.index + open[0].length);
    this.after = xml.slice(close);
    const body = xml.slice(open.index + open[0].length, close);
    for (const m of body.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const attrs = m[1]!;
      const cells: Cell[] = [];
      for (const c of (m[2] ?? '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = attr(c[1]!, 'r')!;
        cells.push({
          ref,
          column: columnIndex(splitRef(ref).column),
          attrs: c[1]!,
          inner: c[2] ?? null,
        });
      }
      this.rows.push({ n: Number(attr(attrs, 'r')), attrs, cells });
    }
  }

  private row(n: number): Row {
    let at = this.rows.findIndex((r) => r.n >= n);
    if (at < 0) at = this.rows.length;
    if (this.rows[at]?.n === n) return this.rows[at]!;
    const row: Row = { n, attrs: ` r="${n}"`, cells: [] };
    this.rows.splice(at, 0, row);
    return row;
  }

  private cell(ref: string): Cell {
    const { column, row: n } = splitRef(ref);
    const row = this.row(n);
    const index = columnIndex(column);
    let at = row.cells.findIndex((c) => c.column >= index);
    if (at < 0) at = row.cells.length;
    if (row.cells[at]?.column === index) return row.cells[at]!;
    const cell: Cell = { ref, column: index, attrs: ` r="${ref}"`, inner: null };
    row.cells.splice(at, 0, cell);
    return cell;
  }

  /** The value of a shared-string cell, as its index; null for anything else. */
  sharedStringIndex(ref: string): number | null {
    const { column, row: n } = splitRef(ref);
    const index = columnIndex(column);
    const cell = this.rows.find((r) => r.n === n)?.cells.find((c) => c.column === index);
    if (!cell?.inner || attr(cell.attrs, 't') !== 's') return null;
    const v = /<v>(\d+)<\/v>/.exec(cell.inner)?.[1];
    return v === undefined ? null : Number(v);
  }

  /** Write text as an inline string, keeping the cell's style (or using another cell's). */
  setText(ref: string, text: string, styleFrom?: string) {
    const cell = this.cell(ref);
    const style = attr(styleFrom ? this.cell(styleFrom).attrs : cell.attrs, 's');
    cell.attrs = ` r="${ref}"${style ? ` s="${style}"` : ''} t="inlineStr"`;
    cell.inner = `<is><t xml:space="preserve">${escapeXml(text)}</t></is>`;
  }

  /** Index of a cell's style in the workbook's `cellXfs`. */
  styleOf(ref: string): number {
    return Number(attr(this.cell(ref).attrs, 's') ?? 0);
  }

  setStyle(ref: string, style: number) {
    const cell = this.cell(ref);
    cell.attrs = `${cell.attrs.replace(/\s+s="[^"]*"/, '')} s="${style}"`;
  }

  /** Only these rows are printed and shown; the rest of the print range is hidden. */
  showOnlyRows(keep: ReadonlySet<number>, from: number, to: number) {
    for (let n = from; n <= to; n++) if (!keep.has(n)) this.row(n);
    for (const row of this.rows) {
      if (keep.has(row.n)) continue;
      row.attrs = `${row.attrs.replace(/\s+hidden="[^"]*"/, '')} hidden="1"`;
    }
  }

  /** Remove cells in a range of rows left of a column (rows shared with another section). */
  clearLeftOf(column: string, fromRow: number, toRow: number) {
    const limit = columnIndex(column);
    for (const row of this.rows) {
      if (row.n < fromRow || row.n > toRow) continue;
      row.cells = row.cells.filter((c) => c.column >= limit);
    }
  }

  toString(): string {
    const rows = this.rows.map((r) => {
      if (r.cells.length === 0) return `<row${r.attrs}/>`;
      const cells = r.cells.map((c) =>
        c.inner === null ? `<c${c.attrs}/>` : `<c${c.attrs}>${c.inner}</c>`,
      );
      return `<row${r.attrs}>${cells.join('')}</row>`;
    });
    return `${this.before}${rows.join('')}${this.after}`;
  }
}
