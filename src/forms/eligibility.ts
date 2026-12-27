import type { Profile } from '@/model/profile';

export type EligibilityEntry = Profile['eligibility']['items'][number];

/** Rows for eligibilities on page 2 (C2 rows 5–11) in every version; more go to sheet C7. */
export const ELIGIBILITY_FIRST_ROW = 5;
export const ELIGIBILITY_ROWS_ON_PAGE = 7;

/** Eligibilities named in the 2026 guide (the user can still type any other). */
export const ELIGIBILITY_SUGGESTIONS: readonly string[] = [
  'Career Service Professional',
  'Career Service Sub-Professional',
  'RA 1080 (Board/Bar)',
  'Barangay Official',
  'Barangay Health Worker',
  'PD 907 – Honor Graduate',
  'EO 132/790 – Veteran Preference Rating',
  'PD 997 – Scientific and Technological Specialist',
  'Stenographer',
  'CES/CSEE',
];

export function emptyEligibility(id: string): EligibilityEntry {
  return {
    id,
    name: '',
    rating: '',
    examDate: '',
    examPlace: '',
    licenseNumber: '',
    validUntil: '',
  };
}

/** True once anything has been typed into the entry. */
export function eligibilityStarted(e: EligibilityEntry): boolean {
  return [e.name, e.rating, e.examDate, e.examPlace, e.licenseNumber, e.validUntil].some(
    (v) => v.trim().length > 0,
  );
}
