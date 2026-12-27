import { CHILDREN_ROWS_ON_PAGE } from '@/forms/family';
import { ELIGIBILITY_ROWS_ON_PAGE, eligibilityStarted } from '@/forms/eligibility';
import { EDUCATION_LEVELS, entriesOf } from '@/forms/education';
import type { Layout, LayoutCell, LayoutPage } from '@/forms/layouts/types';
import { LEARNING_ROWS_ON_PAGE, learningStarted, learningFirstRow } from '@/forms/learning';
import { OTHER_LISTS, OTHER_ROWS_ON_PAGE, otherFirstRow } from '@/forms/other';
import { filled } from '@/forms/validate/rules';
import type { PdsVersionId } from '@/forms/versions';
import { VOLUNTARY_FIRST_ROW, VOLUNTARY_ROWS_ON_PAGE, voluntaryStarted } from '@/forms/voluntary';
import { WORK_FIRST_ROW, WORK_ROWS_ON_PAGE, workStarted } from '@/forms/work';
import type { Profile } from '@/model/profile';
import type { Target } from './target';

/**
 * Continuation sheets. The 2026 guide numbers them C5–C11 (family, education, eligibility, work,
 * voluntary work, L&D, other information), but the official workbooks do not include them. Each one
 * here is cut from the official page that holds the table: its title and column headings, empty
 * rows for the entries, and the signature and date row. Cell references stay those of the official
 * page, so a section fills a continuation sheet with the same cell map as the page itself.
 */
export type ContinuationCode = 'C5' | 'C6' | 'C7' | 'C8' | 'C9' | 'C10' | 'C11';

export interface ContinuationSpec {
  code: ContinuationCode;
  source: 'C1' | 'C2' | 'C3';
  /** First row of the section title and column headings (inclusive), up to the first entry row. */
  headerFrom: number;
  /** Entry rows, inclusive. */
  dataFrom: number;
  dataTo: number;
  /** Only cells from this column on are kept in rows below the title (children share their rows). */
  fromColumn?: string;
  /** The row with the signature and date. */
  footerRow: number;
}

/** Positions read from the compiled layouts; 2017 has one more row above L&D on page 3. */
export function continuationSpecs(version: PdsVersionId): ContinuationSpec[] {
  const lastRow = (first: number, rows: number) => first + rows - 1;
  const learning = learningFirstRow(version);
  const other = otherFirstRow(version);
  const c3Footer = version === 'pds-2017' ? 51 : 50;
  return [
    {
      code: 'C5',
      source: 'C1',
      headerFrom: 35,
      dataFrom: 37,
      dataTo: lastRow(37, CHILDREN_ROWS_ON_PAGE),
      fromColumn: 'I',
      footerRow: 60,
    },
    { code: 'C6', source: 'C1', headerFrom: 50, dataFrom: 54, dataTo: 58, footerRow: 60 },
    {
      code: 'C7',
      source: 'C2',
      headerFrom: 2,
      dataFrom: 5,
      dataTo: lastRow(5, ELIGIBILITY_ROWS_ON_PAGE),
      footerRow: 47,
    },
    {
      code: 'C8',
      source: 'C2',
      headerFrom: 13,
      dataFrom: WORK_FIRST_ROW,
      dataTo: lastRow(WORK_FIRST_ROW, WORK_ROWS_ON_PAGE),
      footerRow: 47,
    },
    {
      code: 'C9',
      source: 'C3',
      headerFrom: 2,
      dataFrom: VOLUNTARY_FIRST_ROW,
      dataTo: lastRow(VOLUNTARY_FIRST_ROW, VOLUNTARY_ROWS_ON_PAGE),
      footerRow: c3Footer,
    },
    {
      code: 'C10',
      source: 'C3',
      headerFrom: 14,
      dataFrom: learning,
      dataTo: lastRow(learning, LEARNING_ROWS_ON_PAGE),
      footerRow: c3Footer,
    },
    {
      code: 'C11',
      source: 'C3',
      headerFrom: other - 2,
      dataFrom: other,
      dataTo: lastRow(other, OTHER_ROWS_ON_PAGE),
      footerRow: c3Footer,
    },
  ];
}

/** Sheet name of a continuation page: C8, then C8-2, C8-3… */
export const continuationSheet = (code: ContinuationCode, page: number) =>
  page <= 1 ? code : `${code}-${page}`;

/** How many sheets a list needs beyond the rows on the official page. */
const pagesFor = (count: number, rows: number) => Math.max(0, Math.ceil(count / rows) - 1);

/** Continuation sheets the profile needs, per code. */
export function continuationPages(p: Profile): Record<ContinuationCode, number> {
  const schools = EDUCATION_LEVELS.map(
    (level) => entriesOf(p.education, level).filter((e) => filled(e.school)).length,
  );
  const other = OTHER_LISTS.map((list) => p.other[list].filter((s) => filled(s)).length);
  return {
    C5: p.family.children.na ? 0 : pagesFor(p.family.children.items.length, CHILDREN_ROWS_ON_PAGE),
    C6: Math.max(0, ...schools, 1) - 1,
    C7: p.eligibility.na
      ? 0
      : pagesFor(p.eligibility.items.filter(eligibilityStarted).length, ELIGIBILITY_ROWS_ON_PAGE),
    C8: p.work.na ? 0 : pagesFor(p.work.items.filter(workStarted).length, WORK_ROWS_ON_PAGE),
    C9: p.voluntary.na
      ? 0
      : pagesFor(p.voluntary.items.filter(voluntaryStarted).length, VOLUNTARY_ROWS_ON_PAGE),
    C10: p.learning.na
      ? 0
      : pagesFor(p.learning.items.filter(learningStarted).length, LEARNING_ROWS_ON_PAGE),
    C11: pagesFor(Math.max(0, ...other), OTHER_ROWS_ON_PAGE),
  };
}

/** Height of the line added above a continuation sheet, naming the sheet and the applicant. */
const TITLE_HEIGHT = 24;
/** Row number of that line; official rows start at 1. */
export const TITLE_ROW = 0;

const rowOf = (ref: string) => Number(/\d+/.exec(ref)![0]);
const columnOf = (ref: string) => /^[A-Z]+/.exec(ref)![0];

/** Cut a continuation sheet out of an official page. */
function slicePage(
  source: LayoutPage,
  spec: ContinuationSpec,
  sheet: string,
  titleFont: number,
): LayoutPage {
  const keep = (n: number) => (n >= spec.headerFrom && n <= spec.dataTo) || n === spec.footerRow;
  const rows: LayoutPage['rows'] = [{ n: TITLE_ROW, y: 0, h: TITLE_HEIGHT }];
  let y = TITLE_HEIGHT;
  for (const r of source.rows) {
    if (!keep(r.n)) continue;
    rows.push({ n: r.n, y, h: r.h });
    y += r.h;
  }
  const newY = new Map(rows.map((r) => [r.n, r.y]));
  const firstColumn = spec.fromColumn
    ? source.columns.findIndex((c) => c.name === spec.fromColumn)
    : 0;
  // The section title (the first header row) always spans the page.
  const inColumns = (c: LayoutCell) =>
    !spec.fromColumn ||
    rowOf(c.ref) <= spec.headerFrom ||
    rowOf(c.ref) === spec.footerRow ||
    source.columns.findIndex((x) => x.name === columnOf(c.ref)) >= firstColumn;

  const cells: LayoutCell[] = source.cells
    .filter((c) => keep(rowOf(c.ref)) && inColumns(c))
    .map((c) => ({ ...c, y: newY.get(rowOf(c.ref))! }));
  const first = source.columns[0]!;
  const last = source.columns[source.columns.length - 1]!;
  cells.unshift({
    ref: `${first.name}${TITLE_ROW}`,
    to: `${last.name}${TITLE_ROW}`,
    x: 0,
    y: 0,
    w: source.width,
    h: TITLE_HEIGHT,
    text: `CONTINUATION SHEET ${sheet}`,
    font: titleFont,
    align: { h: 'left', v: 'center' },
  });
  return {
    sheet,
    continuationOf: source.sheet,
    width: source.width,
    height: y,
    printScale: source.printScale,
    columns: source.columns,
    rows,
    cells,
    checkboxes: [],
    dropdowns: [],
    shapes: [],
  };
}

/**
 * The official pages plus the continuation sheets this profile needs, placed in the form's order
 * after page 4 (C5, C6…). A profile that fits the official pages gets the layout back unchanged.
 */
export function expandLayout(profile: Profile, layout: Layout): Layout {
  const needed = continuationPages(profile);
  if (Object.values(needed).every((n) => n === 0)) return layout;
  const fonts = [...layout.fonts];
  const titleFont = fonts.push({ family: 'Arial', size: 9, bold: true }) - 1;
  const pages = [...layout.pages];
  for (const spec of continuationSpecs(profile.meta.pdsVersion)) {
    const source = layout.pages.find((p) => p.sheet === spec.source);
    if (!source) continue;
    for (let page = 1; page <= needed[spec.code]; page++)
      pages.push(slicePage(source, spec, continuationSheet(spec.code, page), titleFont));
  }
  return { ...layout, fonts, pages };
}

/**
 * Where the `index`-th entry of a list goes: its row on the official page, or the same row on a
 * continuation sheet (rows are counted per sheet). Writes to sheets missing from the layout are
 * ignored, so sections can always place every entry.
 */
export function placeEntry<T extends object>(
  row: (rowIndex: number) => T,
  index: number,
  rowsPerPage: number,
  code: ContinuationCode,
): T {
  const page = Math.floor(index / rowsPerPage);
  const placed = row(index % rowsPerPage);
  return page === 0 ? placed : onSheet(placed, continuationSheet(code, page));
}

/** The same targets on another sheet. */
export function onSheet<T extends object>(row: T, sheet: string): T {
  return Object.fromEntries(
    Object.entries(row).map(([k, t]: [string, Target | undefined]) => [k, t ? { ...t, sheet } : t]),
  ) as T;
}
