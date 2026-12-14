/**
 * Layout compiler (plan §5.4): reads an official CS Form No. 212 workbook and produces the
 * version-independent page layout the preview and exporters draw from.
 *
 * Only what the CSC workbooks use is supported: shared strings (incl. rich text), solid fills,
 * thin/medium borders, indexed/theme/RGB colors, merges, print areas, hidden rows/columns,
 * and VML tick boxes and dropdowns.
 */
import JSZip from 'jszip';
import { XMLParser } from 'fast-xml-parser';
import type {
  Layout,
  LayoutBorder,
  LayoutCell,
  LayoutControl,
  LayoutFont,
  LayoutPage,
  LayoutShape,
} from '../../src/forms/layouts/types.ts';

type X = Record<string, unknown>;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: false,
  isArray: (name) =>
    [
      'sheet',
      'definedName',
      'Relationship',
      'si',
      'r',
      'font',
      'fill',
      'border',
      'xf',
      'rgbColor',
      'col',
      'row',
      'c',
      'mergeCell',
    ].includes(name),
});

const arr = <T = X>(v: unknown): T[] => (Array.isArray(v) ? v : v == null ? [] : [v]) as T[];
const num = (v: unknown, fallback = 0) => (v == null || v === '' ? fallback : Number(v));
const round = (n: number) => Math.round(n * 100) / 100;

/** Arial 10 (the workbooks' default font): maximum digit width in pixels at 96 dpi. */
export const MAX_DIGIT_WIDTH_PX = 7;
const PX_TO_PT = 0.75;

/**
 * Excel prints columns wider than they appear on screen (it measures the font at the printer's
 * resolution). Measured against the Excel-printed PDS PDFs in templates/official (2025: 1.099–1.104
 * on all four pages; 2017: 1.08–1.10), with row heights, which print exactly, as the reference.
 * Applied to column widths and to horizontal offsets inside columns.
 */
export const PRINT_WIDTH_FACTOR = 1.1;

/** Excel column width (characters) → points, as Excel lays it out on screen. */
export function columnWidthPt(width: number, mdw = MAX_DIGIT_WIDTH_PX): number {
  const px = Math.trunc(((256 * width + Math.trunc(128 / mdw)) / 256) * mdw);
  return px * PX_TO_PT;
}

/** "AB" → 28 (1-based). */
export function columnNumber(name: string): number {
  let n = 0;
  for (const ch of name) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

export function columnName(n: number): string {
  let s = '';
  for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

export function parseRef(ref: string): { col: number; row: number } {
  const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(ref);
  if (!m) throw new Error(`Bad cell reference ${ref}`);
  return { col: columnNumber(m[1]!), row: Number(m[2]) };
}

// ── Colors ──────────────────────────────────────────────────────────────────

function applyTint(hex: string, tint: number): string {
  if (!tint) return hex;
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16);
    const v = tint < 0 ? c * (1 + tint) : c + (255 - c) * tint;
    return Math.round(v).toString(16).padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`.toUpperCase();
}

interface Palette {
  indexed: string[];
  theme: string[];
}

function resolveColor(c: X | undefined, palette: Palette): string | undefined {
  if (!c) return undefined;
  let hex: string | undefined;
  if (typeof c.rgb === 'string') hex = `#${c.rgb.slice(-6)}`;
  else if (c.indexed != null) {
    const i = num(c.indexed);
    if (i === 64)
      hex = '#000000'; // system foreground
    else if (i === 65)
      hex = '#FFFFFF'; // system background
    else hex = palette.indexed[i];
  } else if (c.theme != null) hex = palette.theme[num(c.theme)];
  if (!hex) return undefined;
  return applyTint(hex.toUpperCase(), num(c.tint));
}

function themePalette(themeXml: string | undefined): string[] {
  if (!themeXml) return [];
  const scheme = /<a:clrScheme[^>]*>([\s\S]*?)<\/a:clrScheme>/.exec(themeXml)?.[1] ?? '';
  const order = ['lt1', 'dk1', 'lt2', 'dk2', 'accent1', 'accent2', 'accent3', 'accent4'];
  order.push('accent5', 'accent6', 'hlink', 'folHlink');
  return order.map((name) => {
    const block = new RegExp(`<a:${name}>([\\s\\S]*?)</a:${name}>`).exec(scheme)?.[1] ?? '';
    const v = /(?:srgbClr val|lastClr)="([0-9A-Fa-f]{6})"/.exec(block)?.[1];
    return v ? `#${v.toUpperCase()}` : '#000000';
  });
}

// ── Styles ──────────────────────────────────────────────────────────────────

interface Style {
  font: LayoutFont;
  fill?: string;
  border: Partial<Record<'top' | 'right' | 'bottom' | 'left', LayoutBorder>>;
  align: NonNullable<LayoutCell['align']>;
  /** True when the style differs from the workbook default (worth emitting an empty cell). */
  styled: boolean;
}

const BORDER_WIDTH: Record<string, number> = {
  hair: 0.25,
  thin: 0.5,
  dotted: 0.5,
  dashed: 0.5,
  medium: 1,
  mediumDashed: 1,
  thick: 1.5,
  double: 1.5,
};

const FAMILIES = ['Arial', 'Arial Narrow', 'Arial Black', 'Tahoma'] as const;

function toFont(f: X, palette: Palette): LayoutFont {
  const name = String((f.name as X | undefined)?.val ?? (f.rFont as X | undefined)?.val ?? 'Arial');
  const family = (FAMILIES as readonly string[]).includes(name)
    ? (name as LayoutFont['family'])
    : 'Arial';
  const font: LayoutFont = { family, size: num((f.sz as X | undefined)?.val, 10) };
  const flag = (key: string) => {
    const v = f[key] as X | undefined;
    return v != null && v.val !== '0' && v.val !== 'false';
  };
  if (flag('b')) font.bold = true;
  if (flag('i')) font.italic = true;
  if (f.u != null && (f.u as X).val !== 'none') font.underline = true;
  const color = resolveColor(f.color as X | undefined, palette);
  if (color && color !== '#000000') font.color = color;
  return font;
}

function readStyles(xml: string, palette: Palette) {
  const ss = (parser.parse(xml) as X).styleSheet as X;
  const custom = arr<X>(((ss.colors as X | undefined)?.indexedColors as X | undefined)?.rgbColor);
  if (custom.length) palette.indexed = custom.map((c) => `#${String(c.rgb).slice(-6)}`);

  const fonts = arr<X>((ss.fonts as X).font).map((f) => toFont(f, palette));
  const fills = arr<X>((ss.fills as X).fill).map((f) => {
    const p = f.patternFill as X | undefined;
    return p?.patternType === 'solid' ? resolveColor(p.fgColor as X, palette) : undefined;
  });
  const borders = arr<X>((ss.borders as X).border).map((b) => {
    const out: Style['border'] = {};
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      const s = b[side] as X | undefined;
      const style = s?.style as string | undefined;
      if (!style || style === 'none') continue;
      const color = resolveColor(s!.color as X | undefined, palette);
      out[side] = {
        width: BORDER_WIDTH[style] ?? 0.5,
        ...(color && color !== '#000000' ? { color } : {}),
      };
    }
    return out;
  });

  const styles: Style[] = arr<X>((ss.cellXfs as X).xf).map((xf) => {
    const a = (xf.alignment as X | undefined) ?? {};
    const align: Style['align'] = {};
    const h = a.horizontal as string | undefined;
    if (h === 'center' || h === 'centerContinuous') align.h = 'center';
    else if (h === 'right') align.h = 'right';
    else if (h === 'justify' || h === 'distributed') align.h = 'justify';
    else if (h === 'left') align.h = 'left';
    const v = (a.vertical as string | undefined) ?? 'bottom';
    align.v = v === 'top' ? 'top' : v === 'center' || v === 'distributed' ? 'center' : 'bottom';
    if (a.wrapText === '1' || a.wrapText === 'true') align.wrap = true;
    if (a.shrinkToFit === '1' || a.shrinkToFit === 'true') align.shrink = true;
    if (num(a.indent)) align.indent = num(a.indent);
    const fontId = num(xf.fontId);
    const fill = fills[num(xf.fillId)];
    const border = borders[num(xf.borderId)] ?? {};
    return {
      font: fonts[fontId] ?? fonts[0]!,
      ...(fill ? { fill } : {}),
      border,
      align,
      styled: fontId !== 0 || !!fill || Object.keys(border).length > 0,
    };
  });
  return { fonts, styles };
}

// ── Shared strings ──────────────────────────────────────────────────────────

type Rich = Array<{ text: string; font?: LayoutFont }>;

const textOf = (t: unknown): string =>
  t == null ? '' : typeof t === 'string' ? t : String((t as X)['#text'] ?? '');

function readSharedStrings(xml: string | undefined, palette: Palette): Rich[] {
  if (!xml) return [];
  const sst = (parser.parse(xml) as X).sst as X;
  return arr<X>(sst.si).map((si) => {
    const runs = arr<X>(si.r);
    if (!runs.length) return [{ text: textOf(si.t) }];
    return runs.map((r) => ({
      text: textOf(r.t),
      ...(r.rPr ? { font: toFont(r.rPr as X, palette) } : {}),
    }));
  });
}

// ── VML form controls ───────────────────────────────────────────────────────

interface RawControl {
  id: string;
  type: 'Checkbox' | 'Drop';
  label: string;
  size: number;
  /** col, colOffPx, row, rowOffPx, col2, col2OffPx, row2, row2OffPx (0-based). */
  anchor: number[];
}

function readVml(vml: string | undefined): RawControl[] {
  if (!vml) return [];
  const out: RawControl[] = [];
  for (const m of vml.matchAll(/<v:shape\b([^>]*)>([\s\S]*?)<\/v:shape>/g)) {
    const body = m[2]!;
    const type = /ObjectType="(\w+)"/.exec(body)?.[1];
    if (type !== 'Checkbox' && type !== 'Drop') continue;
    // Older files carry the shape id as o:spid only.
    const id = /(?:\bid|o:spid)="_x0000_(s\d+)"/.exec(m[1]!)?.[1] ?? '';
    const anchor = (/<x:Anchor>([^<]*)<\/x:Anchor>/.exec(body)?.[1] ?? '')
      .split(',')
      .map((s) => Number(s.trim()));
    const textbox = /<v:textbox[\s\S]*?<\/v:textbox>/.exec(body)?.[0] ?? '';
    const label = textbox
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const size = Number(/size="(\d+)"/.exec(textbox)?.[1] ?? 160) / 20;
    out.push({ id, type, label, size, anchor });
  }
  return out;
}

// ── DrawingML shapes (text boxes, lines) ────────────────────────────────────

const EMU_PER_PT = 12700;
/** Shapes that are fallback pictures of form controls; the controls come from the VML. */
const CONTROL_NAMES = /^(Check Box|Drop Down|Option Button|Label|List Box|Group Box|Button)\b/;

interface RawShape {
  kind: 'box' | 'line';
  /** col, colOff (EMU), row, rowOff (EMU), col2, ..., all 0-based. */
  anchor: number[];
  stroke?: LayoutBorder;
  paragraphs: Array<{
    align?: 'left' | 'center' | 'right';
    size: number;
    runs: Array<{ text: string; font: LayoutFont }>;
  }>;
  anchorText?: 'top' | 'center' | 'bottom';
  inset: [number, number, number, number];
}

function readDrawing(xml: string | undefined, palette: Palette): RawShape[] {
  if (!xml) return [];
  const body = xml.replace(/<mc:AlternateContent[\s\S]*?<\/mc:AlternateContent>/g, '');
  const out: RawShape[] = [];
  for (const m of body.matchAll(/<xdr:twoCellAnchor\b[^>]*>([\s\S]*?)<\/xdr:twoCellAnchor>/g)) {
    const a = m[1]!;
    const name = /<xdr:cNvPr[^>]*\bname="([^"]*)"/.exec(a)?.[1] ?? '';
    if (CONTROL_NAMES.test(name)) continue;
    const pos = (tag: 'from' | 'to') => {
      const block = new RegExp(`<xdr:${tag}>([\\s\\S]*?)</xdr:${tag}>`).exec(a)?.[1] ?? '';
      const v = (k: string) =>
        Number(new RegExp(`<xdr:${k}>(\\d+)</xdr:${k}>`).exec(block)?.[1] ?? 0);
      return [v('col'), v('colOff'), v('row'), v('rowOff')];
    };
    const ln = /<a:ln\b([^>]*)>([\s\S]*?)<\/a:ln>/.exec(a);
    const lnColor = ln && /<a:solidFill>[\s\S]*?val="([0-9A-Fa-f]{6})"/.exec(ln[2]!)?.[1];
    const stroke: LayoutBorder | undefined =
      ln && lnColor && !/<a:noFill\/>/.test(ln[2]!.split('<a:solidFill>')[0]!)
        ? {
            width: round(Number(/\bw="(\d+)"/.exec(ln[1]!)?.[1] ?? 9525) / EMU_PER_PT),
            ...(lnColor.toUpperCase() !== '000000' ? { color: `#${lnColor.toUpperCase()}` } : {}),
          }
        : undefined;
    const paragraphs: RawShape['paragraphs'] = [];
    for (const p of a.matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)) {
      const algn = /<a:pPr[^>]*\balgn="(\w+)"/.exec(p[1]!)?.[1];
      const runs = [...p[1]!.matchAll(/<a:r>([\s\S]*?)<\/a:r>/g)].map((r) => {
        const rPr = /<a:rPr\b([^>]*?)\/?>(?:([\s\S]*?)<\/a:rPr>)?/.exec(r[1]!);
        const attrs = rPr?.[1] ?? '';
        const color = /val="([0-9A-Fa-f]{6})"/.exec(rPr?.[2] ?? '')?.[1];
        const font: LayoutFont = {
          family: 'Arial',
          size: Number(/\bsz="(\d+)"/.exec(attrs)?.[1] ?? 1100) / 100,
        };
        if (/\bb="1"/.test(attrs)) font.bold = true;
        if (/\bi="1"/.test(attrs)) font.italic = true;
        if (/\bu="(?!none)\w+"/.test(attrs)) font.underline = true;
        if (color && color.toUpperCase() !== '000000') font.color = `#${color.toUpperCase()}`;
        const text = (/<a:t>([\s\S]*?)<\/a:t>/.exec(r[1]!)?.[1] ?? '')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'");
        return { text, font };
      });
      paragraphs.push({
        ...(algn === 'ctr'
          ? { align: 'center' as const }
          : algn === 'r'
            ? { align: 'right' as const }
            : {}),
        // Empty paragraphs keep the height of their end-of-paragraph font.
        size:
          runs[0]?.font.size ??
          Number(/<a:endParaRPr[^>]*\bsz="(\d+)"/.exec(p[1]!)?.[1] ?? 1100) / 100,
        runs,
      });
    }
    const hasText = paragraphs.some((p) => p.runs.some((r) => r.text.trim()));
    const isLine = /<xdr:cxnSp\b/.test(a) || /prst="line"/.test(a);
    if (!hasText && !stroke) continue;
    const bodyPr = /<a:bodyPr\b([^>]*)>/.exec(a)?.[1] ?? '';
    const anchor = /\banchor="(\w+)"/.exec(bodyPr)?.[1];
    // Default insets are 0.1 in left/right and 0.05 in top/bottom.
    const ins = (k: string, d: number) =>
      round(Number(new RegExp(`\\b${k}Ins="(\\d+)"`).exec(bodyPr)?.[1] ?? d) / EMU_PER_PT);
    out.push({
      inset: [ins('t', 45720), ins('r', 91440), ins('b', 45720), ins('l', 91440)],
      kind: isLine ? 'line' : 'box',
      anchor: [...pos('from'), ...pos('to')],
      ...(stroke ? { stroke } : {}),
      paragraphs: hasText ? paragraphs : [],
      ...(anchor === 'ctr'
        ? { anchorText: 'center' as const }
        : anchor === 'b'
          ? { anchorText: 'bottom' as const }
          : {}),
    });
  }
  void palette;
  return out;
}

// ── Sheets ──────────────────────────────────────────────────────────────────

function relsTarget(relsXml: string | undefined, id: string, base: string): string | undefined {
  if (!relsXml) return undefined;
  const rels = arr<X>(((parser.parse(relsXml) as X).Relationships as X).Relationship);
  const target = rels.find((r) => r.Id === id)?.Target as string | undefined;
  if (!target) return undefined;
  if (target.startsWith('/')) return target.slice(1);
  const parts = base.split('/').slice(0, -1);
  for (const seg of target.split('/')) {
    if (seg === '..') parts.pop();
    else if (seg !== '.') parts.push(seg);
  }
  return parts.join('/');
}

interface SheetInput {
  name: string;
  xml: string;
  vml?: string;
  drawing?: string;
  printArea: { from: { col: number; row: number }; to: { col: number; row: number } };
}

function compileSheet(
  sheet: SheetInput,
  styles: Style[],
  strings: Rich[],
  fontIndex: (f: LayoutFont) => number,
  palette: Palette,
): LayoutPage {
  const ws = (parser.parse(sheet.xml) as X).worksheet as X;
  const fmt = (ws.sheetFormatPr as X | undefined) ?? {};
  const defaultColWidth = num(fmt.defaultColWidth, 8.43);
  const defaultRowHeight = num(fmt.defaultRowHeight, 12.75);
  const { from, to } = sheet.printArea;

  // Column and row geometry over the whole sheet up to the print area (controls anchor to it).
  const maxCol = Math.max(to.col, 30);
  const colWidth: number[] = [];
  const colHidden: boolean[] = [];
  const colStyle: number[] = [];
  for (let c = 1; c <= maxCol; c++)
    colWidth[c] = columnWidthPt(defaultColWidth) * PRINT_WIDTH_FACTOR;
  for (const col of arr<X>((ws.cols as X | undefined)?.col)) {
    for (let c = num(col.min); c <= Math.min(num(col.max), maxCol); c++) {
      colWidth[c] = columnWidthPt(num(col.width, defaultColWidth)) * PRINT_WIDTH_FACTOR;
      colHidden[c] = col.hidden === '1' || col.hidden === 'true';
      colStyle[c] = num(col.style);
    }
  }
  const rowsXml = arr<X>((ws.sheetData as X).row);
  const maxRow = Math.max(to.row, ...rowsXml.map((r) => num(r.r)));
  const rowHeight: number[] = [];
  const rowHidden: boolean[] = [];
  for (let r = 1; r <= maxRow; r++) rowHeight[r] = defaultRowHeight;
  const cellsXml = new Map<string, X>();
  for (const row of rowsXml) {
    const r = num(row.r);
    if (row.ht != null) rowHeight[r] = num(row.ht);
    rowHidden[r] = row.hidden === '1' || row.hidden === 'true';
    for (const c of arr<X>(row.c)) cellsXml.set(String(c.r), c);
  }

  const visibleCol = (c: number) => !colHidden[c] && colWidth[c]! > 0;
  const visibleRow = (r: number) => !rowHidden[r] && rowHeight[r]! > 0;

  // Absolute positions (hidden = zero size), then shift to the print area's origin.
  const colX: number[] = [0, 0];
  for (let c = 1; c <= maxCol; c++) colX[c + 1] = colX[c]! + (visibleCol(c) ? colWidth[c]! : 0);
  const rowY: number[] = [0, 0];
  for (let r = 1; r <= maxRow; r++) rowY[r + 1] = rowY[r]! + (visibleRow(r) ? rowHeight[r]! : 0);
  /**
   * Position of an anchor: a 0-based column or row plus an offset in screen points. Excel clamps
   * offsets to the cell (e.g. the 2025 C4 "NO" boxes for item 34 are anchored 87 px into a 21 px
   * column); horizontal offsets also scale with the printed column width.
   */
  const atCol = (c0: number, offsetPt: number) => {
    const c = c0 + 1;
    const width = colWidth[c] && visibleCol(c) ? colWidth[c]! : 0;
    return colX[c]! + Math.min(offsetPt * PRINT_WIDTH_FACTOR, width);
  };
  const atRow = (r0: number, offsetPt: number) => {
    const r = r0 + 1;
    const height = rowHeight[r] && visibleRow(r) ? rowHeight[r]! : 0;
    return rowY[r]! + Math.min(offsetPt, height);
  };
  const ox = colX[from.col]!;
  const oy = rowY[from.row]!;
  const x = (c: number) => round(colX[c]! - ox);
  const y = (r: number) => round(rowY[r]! - oy);

  const inArea = (c: number, r: number) =>
    c >= from.col && c <= to.col && r >= from.row && r <= to.row;

  // Merges clipped to the print area.
  const mergeAt = new Map<string, { c1: number; r1: number; c2: number; r2: number }>();
  const covered = new Set<string>();
  for (const mc of arr<X>((ws.mergeCells as X | undefined)?.mergeCell)) {
    const [a, b] = String(mc.ref).split(':');
    const p = parseRef(a!);
    const q = parseRef(b ?? a!);
    if (!inArea(p.col, p.row)) continue;
    const m = { c1: p.col, r1: p.row, c2: Math.min(q.col, to.col), r2: Math.min(q.row, to.row) };
    mergeAt.set(`${p.col}:${p.row}`, m);
    for (let r = m.r1; r <= m.r2; r++)
      for (let c = m.c1; c <= m.c2; c++) if (c !== m.c1 || r !== m.r1) covered.add(`${c}:${r}`);
  }

  const styleOf = (c: number, r: number): Style => {
    const cell = cellsXml.get(`${columnName(c)}${r}`);
    const s = cell?.s != null ? num(cell.s) : (colStyle[c] ?? 0);
    return styles[s] ?? styles[0]!;
  };

  const cells: LayoutCell[] = [];
  for (let r = from.row; r <= to.row; r++) {
    if (!visibleRow(r)) continue;
    for (let c = from.col; c <= to.col; c++) {
      if (!visibleCol(c) || covered.has(`${c}:${r}`)) continue;
      const m = mergeAt.get(`${c}:${r}`) ?? { c1: c, r1: r, c2: c, r2: r };
      const ref = `${columnName(c)}${r}`;
      const style = styleOf(c, r);
      const raw = cellsXml.get(ref);
      let rich: Rich | undefined;
      if (raw?.t === 's') rich = strings[num(textOf(raw.v))];
      else if (raw?.v != null) rich = [{ text: textOf(raw.v) }];
      else if (raw?.t === 'inlineStr') rich = [{ text: textOf((raw.is as X | undefined)?.t) }];
      const text = rich?.map((p) => p.text).join('') ?? '';

      // A merged range's outer borders come from its edge cells.
      const border: LayoutCell['border'] = {};
      const edge = (side: 'top' | 'right' | 'bottom' | 'left', cells: Array<[number, number]>) => {
        for (const [cc, rr] of cells) {
          const b = styleOf(cc, rr).border[side];
          if (b) return (border[side] = b);
        }
      };
      const span = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
      edge(
        'top',
        span(m.c1, m.c2).map((cc) => [cc, m.r1]),
      );
      edge(
        'bottom',
        span(m.c1, m.c2).map((cc) => [cc, m.r2]),
      );
      edge(
        'left',
        span(m.r1, m.r2).map((rr) => [m.c1, rr]),
      );
      edge(
        'right',
        span(m.r1, m.r2).map((rr) => [m.c2, rr]),
      );

      const hasBorder = Object.keys(border).length > 0;
      if (!text.trim() && !style.fill && !hasBorder && !style.styled && !mergeAt.has(`${c}:${r}`))
        continue;

      const w = round(x(m.c2 + 1) - x(m.c1));
      const h = round(y(m.r2 + 1) - y(m.r1));
      if (w <= 0 || h <= 0) continue;
      const cell: LayoutCell = { ref, x: x(m.c1), y: y(m.r1), w, h, font: fontIndex(style.font) };
      if (m.c2 !== m.c1 || m.r2 !== m.r1) cell.to = `${columnName(m.c2)}${m.r2}`;
      if (text) {
        if (rich && rich.length > 1 && rich.some((p) => p.font)) {
          cell.runs = rich
            .filter((p) => p.text)
            .map((p) => ({ text: p.text, font: fontIndex(p.font ?? style.font) }));
        } else cell.text = text;
      }
      const align = { ...style.align };
      if (align.v === 'bottom') delete align.v; // the default
      if (Object.keys(align).length) cell.align = align;
      if (style.fill) cell.fill = style.fill;
      if (hasBorder) cell.border = border;
      cells.push(cell);
    }
  }

  const controls = readVml(sheet.vml).map((ctl) => {
    const [c1, dx1, r1, dy1, c2, dx2, r2, dy2] = ctl.anchor as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    // Anchors are 0-based; offsets are pixels.
    const left = atCol(c1, dx1 * PX_TO_PT) - ox;
    const top = atRow(r1, dy1 * PX_TO_PT) - oy;
    const right = atCol(c2, dx2 * PX_TO_PT) - ox;
    const bottom = atRow(r2, dy2 * PX_TO_PT) - oy;
    const control: LayoutControl = {
      id: ctl.id,
      label: ctl.label,
      x: round(left),
      y: round(top),
      w: round(right - left),
      h: round(bottom - top),
      size: ctl.size,
    };
    return { type: ctl.type, control, visible: c1 + 1 <= to.col && visibleCol(c1 + 1) };
  });

  const columns: LayoutPage['columns'] = [];
  for (let c = from.col; c <= to.col; c++)
    if (visibleCol(c)) columns.push({ name: columnName(c), x: x(c), w: round(colWidth[c]!) });
  const rows: LayoutPage['rows'] = [];
  for (let r = from.row; r <= to.row; r++)
    if (visibleRow(r)) rows.push({ n: r, y: y(r), h: round(rowHeight[r]!) });

  const shapes: LayoutShape[] = readDrawing(sheet.drawing, palette).flatMap((s) => {
    const [c1, dx1, r1, dy1, c2, dx2, r2, dy2] = s.anchor as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    const left = atCol(c1, dx1 / EMU_PER_PT) - ox;
    const top = atRow(r1, dy1 / EMU_PER_PT) - oy;
    const right = atCol(c2, dx2 / EMU_PER_PT) - ox;
    const bottom = atRow(r2, dy2 / EMU_PER_PT) - oy;
    if (right <= 0 || bottom <= 0 || left >= x(to.col + 1) || top >= y(to.row + 1)) return [];
    const shape: LayoutShape = {
      kind: s.kind,
      x: round(left),
      y: round(top),
      w: round(right - left),
      h: round(bottom - top),
    };
    if (s.stroke) shape.stroke = s.stroke;
    if (s.paragraphs.length) {
      shape.inset = s.inset;
      shape.paragraphs = s.paragraphs.map((p) => ({
        ...(p.align ? { align: p.align } : {}),
        size: p.size,
        runs: p.runs.map((r) => ({ text: r.text, font: fontIndex(r.font) })),
      }));
    }
    if (s.anchorText) shape.anchor = s.anchorText;
    return [shape];
  });

  const inside = (ctl: LayoutControl) =>
    ctl.x >= -1 && ctl.y >= -1 && ctl.x < x(to.col + 1) && ctl.y < y(to.row + 1);
  const setup = ws.pageSetup as X | undefined;
  return {
    sheet: sheet.name,
    width: x(to.col + 1),
    height: y(to.row + 1),
    printScale: num(setup?.scale, 100) / 100,
    columns,
    rows,
    cells,
    checkboxes: controls
      .filter((c) => c.type === 'Checkbox' && c.visible && inside(c.control))
      .map((c) => c.control),
    dropdowns: controls
      .filter((c) => c.type === 'Drop' && c.visible && inside(c.control))
      .map((c) => c.control),
    shapes,
  };
}

// ── Workbook ────────────────────────────────────────────────────────────────

/** Compile a CS Form No. 212 workbook. `pages` are the sheet names to include, in order. */
export async function compileWorkbook(
  data: Uint8Array,
  options: { version: string; source: string; pages?: string[] },
): Promise<Layout> {
  const zip = await JSZip.loadAsync(data);
  const read = (path: string) => zip.file(path)?.async('string');

  const palette: Palette = { indexed: [], theme: themePalette(await read('xl/theme/theme1.xml')) };
  const { styles } = readStyles((await read('xl/styles.xml'))!, palette);
  const strings = readSharedStrings(await read('xl/sharedStrings.xml'), palette);

  const fonts: LayoutFont[] = [];
  const fontKeys = new Map<string, number>();
  const fontIndex = (f: LayoutFont) => {
    const key = JSON.stringify(f);
    let i = fontKeys.get(key);
    if (i === undefined) {
      i = fonts.push(f) - 1;
      fontKeys.set(key, i);
    }
    return i;
  };

  const wb = (parser.parse((await read('xl/workbook.xml'))!) as X).workbook as X;
  const sheets = arr<X>((wb.sheets as X).sheet);
  const names = arr<X>((wb.definedNames as X | undefined)?.definedName);
  const wbRels = await read('xl/_rels/workbook.xml.rels');
  const wanted = options.pages ?? ['C1', 'C2', 'C3', 'C4'];

  const pages: LayoutPage[] = [];
  for (const name of wanted) {
    const index = sheets.findIndex((s) => s.name === name);
    if (index < 0) throw new Error(`Sheet ${name} not found`);
    const sheet = sheets[index]!;
    const path = relsTarget(wbRels, String(sheet['r:id']), 'xl/workbook.xml');
    if (!path) throw new Error(`Sheet ${name} has no file`);
    const area = names.find(
      (d) => d.name === '_xlnm.Print_Area' && num(d.localSheetId, -1) === index,
    );
    const relsPath = path.replace(/([^/]+)$/, '_rels/$1.rels');
    const sheetXml = (await read(path))!;
    // Without a print area Excel prints the used range (the sheet's <dimension>).
    const m =
      /!\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)/.exec(textOf(area)) ??
      /<dimension ref="\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)"/.exec(sheetXml);
    if (!m) throw new Error(`Sheet ${name} has no print area`);
    const legacy = /<legacyDrawing r:id="([^"]+)"/.exec(sheetXml)?.[1];
    const sheetRels = await read(relsPath);
    const vmlPath = legacy ? relsTarget(sheetRels, legacy, path) : undefined;
    const drawingId = /<drawing r:id="([^"]+)"/.exec(sheetXml)?.[1];
    const drawingPath = drawingId ? relsTarget(sheetRels, drawingId, path) : undefined;
    pages.push(
      compileSheet(
        {
          name,
          xml: sheetXml,
          vml: vmlPath ? await read(vmlPath) : undefined,
          drawing: drawingPath ? await read(drawingPath) : undefined,
          printArea: {
            from: { col: columnNumber(m[1]!), row: Number(m[2]) },
            to: { col: columnNumber(m[3]!), row: Number(m[4]) },
          },
        },
        styles,
        strings,
        fontIndex,
        palette,
      ),
    );
  }
  return { format: 1, version: options.version, source: options.source, fonts, pages };
}
