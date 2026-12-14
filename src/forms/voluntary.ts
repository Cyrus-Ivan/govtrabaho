import type { Profile } from '@/model/profile';
import { filled } from './validate/rules';

export type VoluntaryEntry = Profile['voluntary']['items'][number];

/** Rows for voluntary work on page 3 (C3 rows 6–12) in every version; more go to sheet C9. */
export const VOLUNTARY_ROWS_ON_PAGE = 7;
export const VOLUNTARY_FIRST_ROW = 6;

export function emptyVoluntary(id: string): VoluntaryEntry {
  return { id, organization: '', from: '', to: '', hours: null, position: '' };
}

/** True once anything has been entered for the entry. */
export const voluntaryStarted = (e: VoluntaryEntry) =>
  filled(e.organization) || !!e.from || !!e.to || e.hours !== null || filled(e.position);
