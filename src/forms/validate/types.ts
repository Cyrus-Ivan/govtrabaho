import type { EducationIssueCode } from './education';
import type { EligibilityIssueCode } from './eligibility';
import type { FamilyIssueCode } from './family';
import type { LearningIssueCode } from './learning';
import type { OtherIssueCode } from './other';
import type { PersonalIssueCode } from './personal';
import type { WorkIssueCode } from './work';
import type { VoluntaryIssueCode } from './voluntary';
import type { QuestionsIssueCode } from './questions';
import type { ReferencesIssueCode } from './references';
import type { WesIssueCode } from './wes';

/**
 * A problem found in the profile (plan §5.7). Issues never block typing or autosave; they are shown
 * next to the field once it has been touched, and later on the Review screen (FR-4.1).
 */
export interface Issue {
  /** Dotted profile path, e.g. "personal.birthDate". Matches the field's `name`. */
  path: string;
  severity: 'error' | 'warning';
  /** Message key under `issues.` in the translations. */
  code: IssueCode;
  /** Values for the message, e.g. the abbreviations found. */
  params?: Record<string, string>;
}

/** Codes used by more than one section (messages in src/i18n/en.ts `issues`). */
export type CommonIssueCode =
  | 'dateInvalid'
  | 'dateFuture'
  | 'dateOrder'
  | 'dateTooOld'
  | 'hoursPositive'
  | 'telephoneFormat'
  | 'yearFuture'
  | 'yearOrder'
  | 'abbreviation';

/** Each section declares its own codes (messages in src/i18n/en/<section>.ts `issues`). */
export type IssueCode =
  | CommonIssueCode
  | PersonalIssueCode
  | FamilyIssueCode
  | EducationIssueCode
  | EligibilityIssueCode
  | WorkIssueCode
  | VoluntaryIssueCode
  | LearningIssueCode
  | OtherIssueCode
  | QuestionsIssueCode
  | ReferencesIssueCode
  | WesIssueCode;
