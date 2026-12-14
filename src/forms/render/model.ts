import type { Layout, LayoutPage } from '@/forms/layouts/types';
import { EDUCATION_LEVELS, EDUCATION_ROW, entriesOf, type EducationLevel } from '@/forms/education';
import { CHILDREN_ROWS_ON_PAGE } from '@/forms/family';
import { personalIdFields } from '@/forms/personal';
import { VERSION_INFO } from '@/forms/versions';
import { formatDate } from '@/lib/dates';
import type { Address, PersonName, Profile } from '@/model/profile';
import { cellMapFor, COUNTRY_DROPDOWN_INDEX, type Target } from './cellMap';

/**
 * What to print where (plan §5.3 `toRenderModel`): the profile turned into positioned text and
 * ticked boxes for one form version. The preview draws it today; the PDF, Excel, and Word writers
 * will use the same model.
 */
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
}

export interface RenderPage {
  sheet: string;
  values: RenderValue[];
  /** VML ids of ticked boxes. */
  checked: string[];
}

export type RenderNote =
  | { code: 'childrenOverflow'; count: number; rows: number }
  /** More schools for a level than its single row on page 1. */
  | { code: 'educationOverflow'; level: EducationLevel; count: number };

export interface RenderModel {
  pages: RenderPage[];
  notes: RenderNote[];
}

export interface RenderOptions {
  /** Write every value in capital letters (FR-1.9). */
  uppercase?: boolean;
}

export const NA = 'N/A';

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

const filled = (s: string | null | undefined): s is string => !!s && s.trim().length > 0;

export function toRenderModel(
  profile: Profile,
  layout: Layout,
  options: RenderOptions = {},
): RenderModel {
  const version = profile.meta.pdsVersion;
  const { PERSONAL, FAMILY, EDUCATION, CHECKBOX_LABELS } = cellMapFor(version);
  const format = VERSION_INFO[version].dateFormat;
  const pages: RenderPage[] = layout.pages.map((p) => ({
    sheet: p.sheet,
    values: [],
    checked: [],
  }));
  const notes: RenderNote[] = [];
  const pageOf = (sheet: string) => layout.pages.findIndex((p) => p.sheet === sheet);
  const fontOf = (page: LayoutPage, ref: string) =>
    page.cells.find((c) => c.ref === ref)?.font ?? 0;

  const put = (target: Target, value: string | null | undefined) => {
    if (!filled(value)) return;
    const index = pageOf(target.sheet);
    const page = layout.pages[index];
    if (!page) return;
    const first = target.ref.split(':')[0]!;
    const cell = page.cells.find((c) => c.ref === first);
    const text = value.trim();
    pages[index]!.values.push({
      ...rangeRect(page, target.ref),
      text: options.uppercase ? text.toUpperCase() : text,
      font: fontOf(page, target.fontFrom ?? first),
      h_align: target.h ?? (cell?.align?.h === 'center' ? 'center' : (cell?.align?.h ?? 'left')),
      v_align: target.v ?? 'center',
      wrap: !!cell?.align?.wrap,
      ref: target.ref,
    });
  };
  /** Blank optional items print N/A once the section has been started ("do not leave blanks"). */
  const putOrNa = (target: Target, value: string, started: boolean) =>
    put(target, filled(value) ? value : started ? NA : '');

  const c1 = layout.pages[pageOf('C1')];
  const tick = (label: string) => {
    const box = c1?.checkboxes.find((b) => b.label === label);
    if (box) pages[pageOf('C1')]!.checked.push(box.id);
  };

  // ── I. Personal information ───────────────────────────────────────────────
  const x = profile.personal;
  const startedI =
    filled(x.name.surname) || filled(x.name.firstName) || filled(x.birthDate) || !!x.sexAtBirth;
  put(PERSONAL.surname, x.name.surname);
  put(PERSONAL.firstName, x.name.firstName);
  putOrNa(PERSONAL.nameExtension, x.name.nameExtension, startedI);
  putOrNa(PERSONAL.middleName, x.name.middleName, startedI);
  put(PERSONAL.birthDate, formatDate(x.birthDate, format));
  put(PERSONAL.birthPlace, x.birthPlace);
  if (x.sexAtBirth) tick(CHECKBOX_LABELS.sex[x.sexAtBirth]);
  if (x.civilStatus) tick(CHECKBOX_LABELS.civilStatus[x.civilStatus]);
  if (x.civilStatus === 'other') put(PERSONAL.civilStatusOther, x.civilStatusOther);
  put(PERSONAL.heightM, x.heightM === null ? '' : String(x.heightM));
  put(PERSONAL.weightKg, x.weightKg === null ? '' : String(x.weightKg));
  put(PERSONAL.bloodType, x.bloodType);
  personalIdFields(version).forEach((f, i) =>
    putOrNa(PERSONAL.idRows[i]!, x.ids[f.field], startedI),
  );
  if (x.citizenship.type) tick(CHECKBOX_LABELS.citizenship[x.citizenship.type]);
  if (x.citizenship.type === 'dual') {
    if (x.citizenship.dualBy) tick(CHECKBOX_LABELS.dualBy[x.citizenship.dualBy]);
    const drop = c1?.dropdowns[COUNTRY_DROPDOWN_INDEX];
    if (drop && filled(x.citizenship.country)) {
      pages[pageOf('C1')]!.values.push({
        x: drop.x,
        y: drop.y,
        w: drop.w,
        h: drop.h,
        text: options.uppercase ? x.citizenship.country.toUpperCase() : x.citizenship.country,
        font: fontOf(c1!, 'D15'),
        h_align: 'center',
        v_align: 'center',
        wrap: false,
        ref: 'country',
      });
    }
  }
  const address = (map: typeof PERSONAL.residential, a: Address) => {
    const started = Object.values(a).some(filled);
    putOrNa(map.houseBlockLot, a.houseBlockLot, started);
    putOrNa(map.street, a.street, started);
    putOrNa(map.subdivision, a.subdivision, started);
    put(map.barangay, a.barangay);
    put(map.cityMunicipality, a.cityMunicipality);
    put(map.province, a.province);
    put(map.zipCode, a.zipCode);
  };
  address(PERSONAL.residential, x.residentialAddress);
  address(
    PERSONAL.permanent,
    x.permanentSameAsResidential ? x.residentialAddress : x.permanentAddress,
  );
  putOrNa(PERSONAL.telephone, x.telephone, startedI);
  put(PERSONAL.mobile, x.mobile);
  putOrNa(PERSONAL.email, x.email, startedI);

  // ── II. Family background ─────────────────────────────────────────────────
  const f = profile.family;
  const name = (
    map: { surname: Target; firstName: Target; middleName: Target; nameExtension?: Target },
    n: PersonName,
    na = false,
  ) => {
    const started = na || filled(n.surname) || filled(n.firstName);
    const v = (s: string) => (na ? NA : s);
    put(map.surname, v(n.surname));
    put(map.firstName, v(n.firstName));
    if (map.nameExtension) putOrNa(map.nameExtension, v(n.nameExtension), started);
    putOrNa(map.middleName, v(n.middleName), started);
  };
  const s = f.spouse;
  name(FAMILY.spouse, s.name, s.na);
  const spouseStarted = s.na || filled(s.name.surname) || filled(s.name.firstName);
  for (const key of ['occupation', 'employer', 'businessAddress', 'telephone'] as const)
    putOrNa(FAMILY.spouse[key], s.na ? '' : s[key], spouseStarted);
  name(FAMILY.father, f.father);
  name(FAMILY.mother, f.mother);

  if (f.children.na) {
    const row = FAMILY.childRow(0);
    put(row.name, NA);
    put(row.birthDate, NA);
  } else {
    f.children.items.slice(0, CHILDREN_ROWS_ON_PAGE).forEach((child, i) => {
      const row = FAMILY.childRow(i);
      put(row.name, child.fullName);
      put(row.birthDate, formatDate(child.birthDate, format));
    });
    if (f.children.items.length > CHILDREN_ROWS_ON_PAGE) {
      notes.push({
        code: 'childrenOverflow',
        count: f.children.items.length,
        rows: CHILDREN_ROWS_ON_PAGE,
      });
    }
  }

  // ── III. Educational background ───────────────────────────────────────────
  // One row per level. Empty levels print N/A once any school is entered; extra schools for a
  // level go to the continuation sheet (C6), noted for the user.
  const startedIII = profile.education.some((e) => filled(e.school));
  for (const level of EDUCATION_LEVELS) {
    const entries = entriesOf(profile.education, level).filter((e) => filled(e.school));
    const row = EDUCATION.row(EDUCATION_ROW[level]);
    const e = entries[0];
    if (!e) {
      if (startedIII) put(row.school, NA);
      continue;
    }
    put(row.school, e.school);
    putOrNa(row.degree, e.degree, true);
    put(row.fromYear, e.fromYear);
    put(row.toYear, e.toYear);
    // Graduates give the year; others give the highest level or units. Once one is given the
    // other cell is N/A; with neither, both stay blank so the gap shows.
    const outcome = filled(e.yearGraduated) || filled(e.highestLevelUnits);
    putOrNa(row.highestLevelUnits, e.highestLevelUnits, outcome);
    putOrNa(row.yearGraduated, e.yearGraduated, outcome);
    putOrNa(row.honors, e.honors, true);
    if (entries.length > 1) notes.push({ code: 'educationOverflow', level, count: entries.length });
  }

  return { pages, notes };
}
