import type { LayoutFont } from '@/forms/layouts/types';

/**
 * Text placement shared by the PDF writer, mirroring how the preview's HTML lays text out
 * (`FormPage`): `white-space: pre-wrap` wrapping, line height 1.15, flex alignment in the cell, and
 * Arial Narrow drawn as Arimo squeezed horizontally. All values are in layout points.
 */

/** Cell padding and indent step, as in `FormPage`. */
export const PAD = 1.5;
export const INDENT_STEP = 9;
/** Arial Narrow is about 82% as wide as Arial; Arimo (metric-compatible with Arial) is squeezed. */
export const NARROW = 0.82;
export const LINE_HEIGHT = 1.15;
/** Arimo's ascent and descent (em); with line-height 1.15 the baseline sits this far below a line's top. */
const ASCENT = 1854 / 2048;
const DESCENT = 434 / 2048;
export const BASELINE = (LINE_HEIGHT - ASCENT - DESCENT) / 2 + ASCENT;

export interface Run {
  text: string;
  font: LayoutFont;
}

export interface Line {
  segments: Run[];
  /** Width without trailing spaces (they hang past the edge, as in CSS). */
  width: number;
  /** Largest font size on the line. */
  size: number;
}

export type Measure = (text: string, font: LayoutFont) => number;

export const squeezeOf = (font: LayoutFont) => (font.family === 'Arial Narrow' ? NARROW : 1);

/**
 * Break runs into lines. Newlines always break; with `maxWidth` finite, words wrap greedily at
 * spaces (a single word wider than the line overflows, as in CSS).
 */
export function breakLines(
  runs: Run[],
  maxWidth: number,
  measure: Measure,
  fallbackSize: number,
): Line[] {
  const lines: Line[] = [];
  let line: Line = { segments: [], width: 0, size: 0 };
  /** Width including trailing spaces. */
  let full = 0;

  const push = () => {
    if (line.size === 0) line.size = fallbackSize;
    lines.push(line);
    line = { segments: [], width: 0, size: 0 };
    full = 0;
  };
  const append = (text: string, font: LayoutFont, w: number, space: boolean) => {
    const last = line.segments[line.segments.length - 1];
    if (last && last.font === font) last.text += text;
    else line.segments.push({ text, font });
    full += w;
    if (!space) line.width = full;
    line.size = Math.max(line.size, font.size);
  };

  for (const run of runs) {
    const parts = run.text.replace(/\r/g, '').split('\n');
    parts.forEach((part, i) => {
      if (i > 0) push();
      for (const token of part.match(/\s+|\S+/g) ?? []) {
        const space = /^\s/.test(token);
        const w = measure(token, run.font);
        if (!space && line.width > 0 && full + w > maxWidth + 1e-6) push();
        append(token, run.font, w, space);
      }
    });
  }
  push();
  return lines;
}

export interface TextBlock {
  /** Box the text is aligned in. */
  box: { x: number; y: number; w: number; h: number };
  runs: Run[];
  /** Font of the box (sets the empty-line height and the squeeze). */
  font: LayoutFont;
  h: 'left' | 'center' | 'right' | 'justify';
  v: 'top' | 'center' | 'bottom';
  wrap: boolean;
  indent?: number;
}

export interface PlacedLine {
  /** Left edge of the line's first glyph and its baseline, in layout points. */
  x: number;
  baseline: number;
  size: number;
  segments: Run[];
}

export interface PlacedText {
  lines: PlacedLine[];
  /** Horizontal squeeze to apply around each line's `x` (1 = none). */
  squeeze: number;
  /** Clip to the box (wrapped text is cut at the cell edge, like `overflow: hidden`). */
  clip: boolean;
}

/** Lay out one cell's text like `FormPage`'s `TextBox`. */
export function placeText(block: TextBlock, measure: Measure): PlacedText {
  const { box, font, wrap } = block;
  const h = block.h === 'justify' ? 'left' : block.h;
  const squeeze = squeezeOf(font);
  const indent = (block.indent ?? 0) * INDENT_STEP;
  const left = box.x + PAD + indent;
  const inner = box.w - 2 * PAD - indent;
  // The text element is `inner / squeeze` wide (then squeezed), or as wide as its text.
  const avail = wrap || h !== 'left' ? inner / squeeze : Infinity;
  const lines = breakLines(block.runs, wrap ? avail : Infinity, measure, font.size);

  const height = lines.reduce((sum, l) => sum + l.size * LINE_HEIGHT, 0);
  let top =
    block.v === 'top'
      ? box.y
      : block.v === 'center'
        ? box.y + (box.h - height) / 2
        : box.y + box.h - height;

  const placed: PlacedLine[] = lines.map((l) => {
    const offset = h === 'right' ? avail - l.width : h === 'center' ? (avail - l.width) / 2 : 0;
    const line = {
      x: left + offset * squeeze,
      baseline: top + l.size * BASELINE,
      size: l.size,
      segments: l.segments,
    };
    top += l.size * LINE_HEIGHT;
    return line;
  });
  return { lines: placed, squeeze, clip: wrap };
}

/** A text box shape's paragraphs (form title, photo box), like `FormPage` draws them. */
export function placeParagraphs(
  shape: {
    x: number;
    y: number;
    w: number;
    h: number;
    inset?: [number, number, number, number];
    anchor?: 'top' | 'center' | 'bottom';
    paragraphs: Array<{ align?: 'left' | 'center' | 'right'; size: number; runs: Run[] }>;
  },
  measure: Measure,
): PlacedLine[] {
  const [it, ir, ib, il] = shape.inset ?? [0, 0, 0, 0];
  const width = shape.w - il - ir;
  const blocks = shape.paragraphs.map((p) => {
    const lines = breakLines(p.runs, width, measure, p.size);
    const height = Math.max(
      p.size * LINE_HEIGHT,
      lines.reduce((s, l) => s + l.size * LINE_HEIGHT, 0),
    );
    return { p, lines, height };
  });
  const total = blocks.reduce((s, b) => s + b.height, 0);
  const area = shape.h - it - ib;
  let top =
    shape.anchor === 'center'
      ? shape.y + it + (area - total) / 2
      : shape.anchor === 'bottom'
        ? shape.y + it + area - total
        : shape.y + it;

  const out: PlacedLine[] = [];
  for (const { p, lines, height } of blocks) {
    let y = top;
    for (const l of lines) {
      const align = p.align ?? 'left';
      const offset =
        align === 'right' ? width - l.width : align === 'center' ? (width - l.width) / 2 : 0;
      if (l.segments.length > 0)
        out.push({
          x: shape.x + il + offset,
          baseline: y + l.size * BASELINE,
          size: l.size,
          segments: l.segments,
        });
      y += l.size * LINE_HEIGHT;
    }
    top += height;
  }
  return out;
}
