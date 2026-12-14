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
}

export type IssueCode =
  | 'dateInvalid'
  | 'dateFuture'
  | 'heightRange'
  | 'weightRange'
  | 'mobileFormat'
  | 'telephoneFormat'
  | 'emailFormat'
  | 'digits16'
  | 'tinFormat'
  | 'zipFormat'
  | 'civilStatusOther'
  | 'dualBy'
  | 'dualCountry'
  | 'childName'
  | 'schoolName'
  | 'yearFuture'
  | 'yearOrder'
  | 'educationOutcome'
  | 'educationBothOutcomes';
