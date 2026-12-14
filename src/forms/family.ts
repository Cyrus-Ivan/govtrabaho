import type { Profile } from '@/model/profile';

type Child = Profile['family']['children']['items'][number];

/** Rows for children on page 1 (C1, rows 37–48) in every version; more go to sheet C5. */
export const CHILDREN_ROWS_ON_PAGE = 12;

/** Oldest first; children without a date of birth keep their order at the end. */
export function sortChildrenByBirthDate(children: Child[]): Child[] {
  return children
    .map((c, i) => ({ c, i }))
    .sort((a, b) => {
      const x = a.c.birthDate;
      const y = b.c.birthDate;
      if (!x || !y) return (x ? 0 : 1) - (y ? 0 : 1) || a.i - b.i;
      return x < y ? -1 : x > y ? 1 : a.i - b.i;
    })
    .map(({ c }) => c);
}
