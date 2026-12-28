import type { Layout, LayoutPage } from '@/forms/layouts/types';
import { filled } from '@/forms/validate/rules';
import { VERSION_INFO, type PdsVersionId } from '@/forms/versions';
import { formatDate } from '@/lib/dates';
import { toPrintable } from '@/lib/printable';
import { upperCaseAnswer } from '@/lib/upperCase';
import type { Profile } from '@/model/profile';
import type { Target } from './target';

/** A value placed on a page, in layout points (see `Layout`). */
export interface RenderValue {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  /** Index into `Layout.fonts`. */
  font: number;
  h_align: 'left' | 'center' | 'right' | 'justify';
  v_align: 'top' | 'center' | 'bottom';
  wrap: boolean;
  /** The cell's reference, for tests and the Excel writer. */
  ref: string;
  /** Cell whose style the Excel writer uses instead of the answer cell's own. */
  styleFrom?: string;
  /** Smaller size than the font's own, for an answer that would not fit (see `fitValues`). */
  size?: number;
  /** The text broken into lines that fit; drawn as they are instead of wrapping `text`. */
  lines?: string[];
  /** Most lines the answer may take, when its height is not all free. */
  maxLines?: number;
  /** The section or question the answer belongs to, for the attached sheet. */
  item?: string;
  /** Gap from the cell's left edge, in indent steps (see `ANSWER_INDENT`). */
  indent?: number;
}

/** An image (photo, e-signature) placed on a page, in layout points. */
export interface RenderImage {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Asset id in the profile's assets (IndexedDB / `.govtrabaho` file). */
  assetId: string;
  /** `cover` fills the box (cropping), `contain` fits inside it. */
  fit: 'cover' | 'contain';
  /** What the image is for, e.g. "photo" or the cell range, for tests and writers. */
  ref: string;
}

export interface RenderPage {
  sheet: string;
  values: RenderValue[];
  /** VML ids of ticked boxes. */
  checked: string[];
  images: RenderImage[];
}

/**
 * Something the user should know about the printout, e.g. entries that go to a continuation
 * sheet. `code` is a message key under `preview.`; `labels` are message keys translated and
 * passed to the message along with `params`.
 */
export interface RenderNote {
  code: string;
  params?: Record<string, string | number>;
  labels?: Record<string, string>;
  /** The page the note is shown under in the preview (default: page 1, "C1"). */
  sheet?: string;
}

export interface RenderOptions {
  /** Write every value but email addresses in capital letters (FR-1.9). */
  uppercase?: boolean;
}

export const NA = 'N/A';

/**
 * Answers keep one look on the page, whatever the template's cell happens to specify: left-aligned
 * with a gap from the border, in this font. The font is in all three compiled layouts.
 */
export const ANSWER_INDENT = 0.3;
const ANSWER_FONT = { family: 'Arial Narrow', size: 9, bold: true } as const;

/** Rectangle covering a cell range on a page, from the layout's column and row geometry. */
export function rangeRect(page: LayoutPage, range: string) {
  const [a, b = a] = range.split(':') as [string, string?];
  const split = (ref: string) => {
    const m = /^([A-Z]+)(\d+)$/.exec(ref);
    if (!m) throw new Error(`Bad reference ${ref}`);
    return { col: m[1]!, row: Number(m[2]) };
  };
  const p = split(a);
  const q = split(b!);
  const c1 = page.columns.find((c) => c.name === p.col);
  const c2 = page.columns.find((c) => c.name === q.col);
  const r1 = page.rows.find((r) => r.n === p.row);
  const r2 = page.rows.find((r) => r.n === q.row);
  if (!c1 || !c2 || !r1 || !r2) throw new Error(`Range ${range} is not on page ${page.sheet}`);
  return { x: c1.x, y: r1.y, w: c2.x + c2.w - c1.x, h: r2.y + r2.h - r1.y };
}

/** What a section renderer gets: the profile and helpers that place values on the pages. */
export interface RenderContext {
  profile: Profile;
  layout: Layout;
  version: PdsVersionId;
  /** An ISO date in the version's format ('' stays ''). */
  date: (iso: string) => string;
  /** Write a value into a cell or range (nothing for blank values). */
  put: (target: Target, value: string | null | undefined) => void;
  /** Blank optional items print N/A once their part of the form has been started. */
  putOrNa: (target: Target, value: string, started: boolean) => void;
  /** Write a value into a rectangle that is not a cell (e.g. a dropdown control). */
  putAt: (
    sheet: string,
    box: { x: number; y: number; w: number; h: number },
    text: string,
    ref: string,
  ) => void;
  /** Tick a box by its printed label (labels unique on the page) or its VML id. */
  tick: (sheet: string, labelOrId: string) => void;
  /** Place an image asset in a rectangle on a page (nothing for a null asset id). */
  image: (
    sheet: string,
    box: { x: number; y: number; w: number; h: number },
    assetId: string | null,
    fit: RenderImage['fit'],
    ref: string,
  ) => void;
  page: (sheet: string) => LayoutPage | undefined;
  /** Continuation sheets cut from an official page, which repeat its signature and date row. */
  continuationsOf: (sheet: string) => string[];
  note: (note: RenderNote) => void;
  /** Name the section whose answers are placed next. */
  section: (name: string) => void;
}

export function createContext(profile: Profile, layout: Layout, options: RenderOptions) {
  const version = profile.meta.pdsVersion;
  const format = VERSION_INFO[version].dateFormat;
  const pages: RenderPage[] = layout.pages.map((p) => ({
    sheet: p.sheet,
    values: [],
    checked: [],
    images: [],
  }));
  const notes: RenderNote[] = [];
  let section = '';
  const indexOf = (sheet: string) => layout.pages.findIndex((p) => p.sheet === sheet);
  const lost = new Map<string, Set<string>>();
  /** A value as the forms' font can print it; what it cannot is noted under the page. */
  const printable = (sheet: string, value: string) => {
    const clean = toPrintable(value.trim());
    if (clean.lost.length > 0)
      lost.set(sheet, new Set([...(lost.get(sheet) ?? []), ...clean.lost]));
    return options.uppercase ? upperCaseAnswer(clean.text) : clean.text;
  };
  const answerFont = Math.max(
    0,
    layout.fonts.findIndex(
      (f) =>
        f.family === ANSWER_FONT.family &&
        f.size === ANSWER_FONT.size &&
        f.bold === ANSWER_FONT.bold &&
        !f.italic &&
        !f.underline &&
        !f.color,
    ),
  );

  const put: RenderContext['put'] = (target, value) => {
    if (!filled(value)) return;
    const index = indexOf(target.sheet);
    const page = layout.pages[index];
    if (!page) return;
    const first = target.ref.split(':')[0]!;
    const cell = page.cells.find((c) => c.ref === first);
    pages[index]!.values.push({
      ...rangeRect(page, target.ref),
      text: printable(target.sheet, value),
      font: answerFont,
      h_align: target.h ?? 'left',
      indent: ANSWER_INDENT,
      v_align: target.v ?? 'center',
      wrap: !!cell?.align?.wrap,
      ref: target.ref,
      item: target.item ?? section,
      ...(target.maxLines ? { maxLines: target.maxLines } : {}),
      ...(target.styleFrom || target.fontFrom
        ? { styleFrom: target.styleFrom ?? target.fontFrom }
        : {}),
    });
  };

  const ctx: RenderContext = {
    profile,
    layout,
    version,
    date: (iso) => formatDate(iso, format),
    put,
    putOrNa: (target, value, started) => put(target, filled(value) ? value : started ? NA : ''),
    putAt: (sheet, box, text, ref) => {
      const index = indexOf(sheet);
      const page = layout.pages[index];
      if (!page || !filled(text)) return;
      pages[index]!.values.push({
        ...box,
        text: printable(sheet, text),
        font: answerFont,
        h_align: 'left',
        indent: ANSWER_INDENT,
        v_align: 'center',
        wrap: false,
        ref,
        item: section,
      });
    },
    tick: (sheet, labelOrId) => {
      const index = indexOf(sheet);
      const box = layout.pages[index]?.checkboxes.find(
        (b) => b.label === labelOrId || b.id === labelOrId,
      );
      if (box) pages[index]!.checked.push(box.id);
    },
    image: (sheet, box, assetId, fit, ref) => {
      const index = indexOf(sheet);
      if (index < 0 || !assetId) return;
      pages[index]!.images.push({ ...box, assetId, fit, ref });
    },
    page: (sheet) => layout.pages[indexOf(sheet)],
    continuationsOf: (sheet) =>
      layout.pages.filter((p) => p.continuationOf === sheet).map((p) => p.sheet),
    note: (n) => notes.push(n),
    section: (name) => {
      section = name;
    },
  };
  /** Notes about characters that could not be printed, once every value is placed. */
  const lostNotes = (): RenderNote[] =>
    [...lost].map(([sheet, chars]) => ({
      code: 'unprintable',
      params: { characters: [...chars].join(' ') },
      sheet,
    }));
  return { ctx, pages, notes, lostNotes };
}
