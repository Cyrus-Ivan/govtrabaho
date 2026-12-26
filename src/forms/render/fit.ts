import type { Layout, LayoutPage } from '@/forms/layouts/types';
import { textWidth, wrapText } from '@/lib/textWidth';
import type { RenderPage, RenderValue } from './context';

/**
 * Cell padding, indent step and line height of the drawn pages. Arial Narrow is about 82% as wide as
 * Arial, so it is drawn as Arimo (metric-compatible with Arial) squeezed.
 */
export const PAD = 1.5;
export const INDENT_STEP = 9;
export const LINE_HEIGHT = 1.15;
export const NARROW = 0.82;

/** Answers shrink in half-point steps down to this size (layout points). */
export const MIN_ANSWER_SIZE = 6;
const STEP = 0.5;
/** Spreadsheet apps set text a little wider than the PDF does, so lines leave some room. */
const SLACK = 0.94;

/** An answer too long for its space even at the smallest size, printed in full on a sheet after the form. */
export interface Attachment {
  /** Number printed on the form and on the attached sheet. */
  n: number;
  /** Where the answer belongs: the section or question, in the form's own words. */
  item: string;
  /** The page it was cut on. */
  sheet: string;
  text: string;
}

const cutMark = (n: number) => `… (see attached sheet, no. ${n})`;

/** Width a value's text has, before Arial Narrow's squeeze. */
export function roomFor(value: RenderValue, narrow: boolean): number {
  const inner = value.w - 2 * PAD - (value.indent ?? 0) * INDENT_STEP;
  return inner / (narrow ? NARROW : 1);
}

/** Lines of `text` at `size` if they fit the box, else null. */
function linesAt(
  text: string,
  size: number,
  room: number,
  maxLines: number,
  bold: boolean,
  splitWords: boolean,
): string[] | null {
  if (!splitWords && text.split(/\s+/).some((word) => textWidth(word, size, bold) > room))
    return null;
  const lines = wrapText(text, size, room, { bold });
  return lines.length <= maxLines ? lines : null;
}

/**
 * Make every answer fit its space on the form: on one line at the normal size if it can, else
 * wrapped and shrunk, else cut with a pointer to an attached sheet that has all of it. The lines are
 * decided here, once, so the preview, print and PDF break them alike.
 */
export function fitValues(layout: Layout, pages: RenderPage[]): Attachment[] {
  const attachments: Attachment[] = [];
  pages.forEach((render, i) => {
    const page: LayoutPage = layout.pages[i]!;
    for (const value of render.values) {
      const font = layout.fonts[value.font]!;
      const bold = !!font.bold;
      const room = SLACK * roomFor(value, font.family === 'Arial Narrow');
      const { text } = value;
      if (!text.includes('\n') && textWidth(text, font.size, bold) <= room) continue;

      // An answer that shares its cell with a printed label has the bottom line only.
      const shared = page.cells.some((c) => c.ref === value.ref.split(':')[0] && c.text?.trim());
      const maxLines = (size: number) =>
        Math.min(
          shared ? 1 : (value.maxLines ?? Infinity),
          Math.max(1, Math.floor((value.h + 0.1) / (size * LINE_HEIGHT))),
        );

      const smallest = Math.min(font.size, MIN_ANSWER_SIZE);
      let fitted: { size: number; lines: string[] } | null = null;
      // Whole words first; an email address or a number is split only when nothing else works.
      for (const splitWords of [false, true])
        for (let size = font.size; !fitted && size >= smallest; size -= STEP) {
          const lines = linesAt(text, size, room, maxLines(size), bold, splitWords);
          if (lines) fitted = { size, lines };
        }

      if (!fitted) {
        const n = attachments.length + 1;
        attachments.push({ n, item: value.item ?? '', sheet: render.sheet, text });
        const mark = cutMark(n);
        const flat = Array.from(text.replace(/\s+/g, ' '));
        const cutAt = (length: number) => {
          const cut = flat.slice(0, length).join('').trimEnd() + mark;
          return linesAt(cut, smallest, room, maxLines(smallest), bold, true);
        };
        let low = 0;
        let high = flat.length;
        while (low < high) {
          const mid = Math.ceil((low + high) / 2);
          if (cutAt(mid)) low = mid;
          else high = mid - 1;
        }
        // Not even the pointer fits the narrowest cells: the number alone.
        const lines = cutAt(low) ?? [`(${n})`];
        value.text = lines.join(' ');
        fitted = { size: smallest, lines };
      }
      if (fitted.size !== font.size) value.size = fitted.size;
      value.lines = fitted.lines;
    }
  });
  return attachments;
}
