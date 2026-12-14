import type { Profile } from '@/model/profile';
import type { PdsVersionId } from './versions';
import { filled } from './validate/rules';

export type LearningEntry = Profile['learning']['items'][number];

/** Rows for L&D on page 3 in every version; more go to sheet C10. */
export const LEARNING_ROWS_ON_PAGE = 21;

/** First L&D row on C3: 18 in 2025/2026, 19 in 2017 (which has an extra instruction row 15). */
export const learningFirstRow = (version: PdsVersionId) => (version === 'pds-2017' ? 19 : 18);

/** Types of L&D named on the form; the user can still type another. */
export const LEARNING_TYPES = ['Managerial', 'Supervisory', 'Technical', 'Foundation'] as const;

export function emptyLearning(id: string): LearningEntry {
  return { id, title: '', from: '', to: '', hours: null, type: '', sponsor: '' };
}

/** True once anything has been entered for the entry. */
export const learningStarted = (e: LearningEntry) =>
  filled(e.title) || !!e.from || !!e.to || e.hours !== null || filled(e.type) || filled(e.sponsor);

/**
 * Most recent first, as the form asks: by start date (end date when there is none). Undated
 * entries keep their order at the end.
 */
export function sortNewestFirst<T extends { from: string; to: string }>(items: T[]): T[] {
  return items
    .map((e, i) => ({ e, i, d: e.from || e.to }))
    .sort((a, b) => {
      if (!a.d || !b.d) return (a.d ? 0 : 1) - (b.d ? 0 : 1) || a.i - b.i;
      return a.d > b.d ? -1 : a.d < b.d ? 1 : a.i - b.i;
    })
    .map(({ e }) => e);
}
