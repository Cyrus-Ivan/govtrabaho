import { CHILDREN_ROWS_ON_PAGE } from '@/forms/family';
import { filled } from '@/forms/validate/rules';
import type { PersonName } from '@/model/profile';
import { NA, type RenderContext } from '../context';
import { placeEntry } from '../continuation';
import { on, type Target } from '../target';

/** Section II on page 1 (C1), the same cells in all versions. */
const besideLabel = (ref: string) => on.C1(ref, { v: 'bottom', fontFrom: 'D10' });

export const FAMILY = {
  spouse: {
    surname: on.C1('D36:H36'),
    firstName: on.C1('D37:F37'),
    nameExtension: besideLabel('G37:H37'),
    middleName: on.C1('D38:H38'),
    occupation: on.C1('D39:H39'),
    employer: on.C1('D40:H40'),
    businessAddress: on.C1('D41:H41'),
    telephone: on.C1('D42:H42'),
  },
  father: {
    surname: on.C1('D43:H43'),
    firstName: on.C1('D44:F44'),
    nameExtension: besideLabel('G44:H44'),
    middleName: on.C1('D45:H45'),
  },
  mother: {
    surname: on.C1('D47:H47'),
    firstName: on.C1('D48:H48'),
    middleName: on.C1('D49:H49'),
  },
  /** Rows 37–48: name in I:L (the template styles it 5 pt, so borrow M37's font), birth in M:N. */
  childRow: (i: number) => ({
    name: on.C1(`I${37 + i}:L${37 + i}`, { fontFrom: 'M37' }),
    birthDate: on.C1(`M${37 + i}:N${37 + i}`),
  }),
} as const;

export function renderFamily(ctx: RenderContext) {
  const { put, putOrNa } = ctx;
  const f = ctx.profile.family;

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
    return;
  }
  f.children.items.forEach((child, i) => {
    const row = placeEntry(FAMILY.childRow, i, CHILDREN_ROWS_ON_PAGE, 'C5');
    put(row.name, child.fullName);
    put(row.birthDate, ctx.date(child.birthDate));
  });
  if (f.children.items.length > CHILDREN_ROWS_ON_PAGE)
    ctx.note({
      code: 'childrenOverflow',
      params: { count: f.children.items.length, rows: CHILDREN_ROWS_ON_PAGE },
    });
}
