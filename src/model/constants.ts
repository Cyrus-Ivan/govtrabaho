/** Plain constants shared by the schema and UI. No runtime dependencies (keeps the first load small). */

export const PROFILE_SCHEMA_VERSION = 1 as const;

/**
 * Maximum lengths of profile text fields. The schema enforces them, and inputs must pass them as
 * `maxLength` so a user can never type or paste a value the schema (and therefore autosave and
 * opening a saved file) would reject.
 */
export const TEXT_MAX = 500;
export const LONG_TEXT_MAX = 4000;
/** Document name. Names from files can be longer; see `clampLabel`. */
export const LABEL_MAX = 120;

export const EDUCATION_LEVELS = [
  'elementary',
  'secondary',
  'vocational',
  'college',
  'graduate',
] as const;
export type EducationLevel = (typeof EDUCATION_LEVELS)[number];

export const QUESTION_IDS = [
  'q34a',
  'q34b',
  'q35a',
  'q35b',
  'q36',
  'q37',
  'q38a',
  'q38b',
  'q39',
  'q40a',
  'q40b',
  'q40c',
] as const;
export type QuestionId = (typeof QUESTION_IDS)[number];
