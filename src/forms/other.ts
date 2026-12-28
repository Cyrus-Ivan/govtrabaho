import type { Profile } from '@/model/profile';
import { filled } from './validate/rules';
import type { PdsVersionId } from './versions';

/** The three lists of Section VIII, in form order (items 31, 32, 33). */
export const OTHER_LISTS = ['skills', 'distinctions', 'memberships'] as const;
export type OtherList = (typeof OTHER_LISTS)[number];

/** Item numbers printed on the form. */
export const OTHER_ITEM: Record<OtherList, string> = {
  skills: '31',
  distinctions: '32',
  memberships: '33',
};

/** Rows for each list on page 3 in every version; more go to sheet C11. */
export const OTHER_ROWS_ON_PAGE = 7;

/** First row of the lists on C3: 42 in 2025/2026, 43 in 2017 (one row lower throughout). */
export const otherFirstRow = (version: PdsVersionId) => (version === 'pds-2017' ? 43 : 42);

/** The items of a list that are printed: none when it is marked not applicable. */
export const otherItems = (p: Profile, list: OtherList): string[] =>
  p.other.na[list] ? [] : p.other[list].filter((s) => filled(s));
