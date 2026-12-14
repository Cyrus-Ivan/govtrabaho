import { EDUCATION_LEVELS, type EducationLevel } from '@/model/constants';
import type { EducationEntry } from '@/model/profile';

export { EDUCATION_LEVELS, type EducationLevel };

/** Page-1 rows for each level (C1 rows 54–58, the same in all versions); more go to sheet C6. */
export const EDUCATION_ROW: Record<EducationLevel, number> = {
  elementary: 54,
  secondary: 55,
  vocational: 56,
  college: 57,
  graduate: 58,
};

/** Elementary and secondary are expected of everyone; the others print N/A when empty. */
export const REQUIRED_LEVELS: readonly EducationLevel[] = ['elementary', 'secondary'];

/**
 * Wording the 2026 guide asks for in the "Basic education/degree/course" column
 * (e.g. "PRIMARY EDUCATION", "JUNIOR HIGH SCHOOL").
 */
export const COURSE_SUGGESTIONS: Partial<Record<EducationLevel, readonly string[]>> = {
  elementary: ['PRIMARY EDUCATION'],
  secondary: ['HIGH SCHOOL', 'JUNIOR HIGH SCHOOL', 'SENIOR HIGH SCHOOL'],
};

export function emptyEducation(id: string, level: EducationLevel): EducationEntry {
  return {
    id,
    level,
    school: '',
    degree: '',
    fromYear: '',
    toYear: '',
    highestLevelUnits: '',
    yearGraduated: '',
    honors: '',
  };
}

/** Entries of one level, in their stored order. */
export function entriesOf(all: EducationEntry[], level: EducationLevel): EducationEntry[] {
  return all.filter((e) => e.level === level);
}

/** Replace one level's entries, keeping the whole list grouped in form order. */
export function withLevel(
  all: EducationEntry[],
  level: EducationLevel,
  entries: EducationEntry[],
): EducationEntry[] {
  return EDUCATION_LEVELS.flatMap((l) => (l === level ? entries : entriesOf(all, l)));
}
