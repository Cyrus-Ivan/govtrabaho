import type { Profile } from '@/model/profile';
import { todayIso, yearsBetween } from '@/lib/dates';
import {
  digitsOnly,
  filled,
  isEmail,
  isMobile,
  isNA,
  isTelephone,
  issueCollector,
  pastDateIssues,
} from './rules';
import type { Issue } from './types';

export type PersonalIssueCode =
  | 'surnameMissing'
  | 'firstNameMissing'
  | 'ageLow'
  | 'heightRange'
  | 'weightRange'
  | 'mobileFormat'
  | 'emailFormat'
  | 'digits16'
  | 'tinFormat'
  | 'zipFormat'
  | 'zipForeign'
  | 'civilStatusOther'
  | 'dualBy'
  | 'dualCountry';

/** The youngest age the Labor Code lets anyone work. */
const WORKING_AGE = 15;

/**
 * Section I checks (plan §5.7 layers 1–2): formats and cross-field rules. Empty fields are not
 * reported here; completeness is shown by section progress and, later, the Review screen.
 */
export function validatePersonal(p: Profile, today: string = todayIso()): Issue[] {
  const x = p.personal;
  const { issues, error, warning } = issueCollector('personal');

  // One without the other is a slip more often than a person with a single name.
  if (filled(x.name.firstName) && !filled(x.name.surname))
    warning('name.surname', 'surnameMissing');
  if (filled(x.name.surname) && !filled(x.name.firstName))
    warning('name.firstName', 'firstNameMissing');

  pastDateIssues(x.birthDate, today, 'birthDate', error);
  if (x.birthDate && x.birthDate <= today && yearsBetween(x.birthDate, today) < WORKING_AGE)
    warning('birthDate', 'ageLow');
  if (x.heightM !== null && (x.heightM < 0.5 || x.heightM > 2.5)) error('heightM', 'heightRange');
  if (x.weightKg !== null && (x.weightKg < 2 || x.weightKg > 300)) error('weightKg', 'weightRange');

  if (x.civilStatus === 'other' && !filled(x.civilStatusOther))
    error('civilStatusOther', 'civilStatusOther');

  if (x.citizenship.type === 'dual') {
    if (!x.citizenship.dualBy) error('citizenship.dualBy', 'dualBy');
    if (!x.citizenship.country) error('citizenship.country', 'dualCountry');
  }

  if (filled(x.ids.philsys) && !isNA(x.ids.philsys) && !/^\d{16}$/.test(digitsOnly(x.ids.philsys)))
    error('ids.philsys', 'digits16');
  // Nine digits, then a branch code of three or, in the BIR's newer format, five.
  if (filled(x.ids.tin) && !isNA(x.ids.tin) && !/^\d{9}(\d{3}|\d{5})?$/.test(digitsOnly(x.ids.tin)))
    error('ids.tin', 'tinFormat');

  for (const key of ['residentialAddress', 'permanentAddress'] as const) {
    if (key === 'permanentAddress' && x.permanentSameAsResidential) continue;
    const zip = x[key].zipCode.trim();
    if (!zip || isNA(zip) || /^\d{4}$/.test(zip)) continue;
    // Not wrong for an address abroad ("94103", "SW1A 1AA").
    if (/^(?=.*\d)[A-Za-z\d][A-Za-z\d -]{3,9}$/.test(zip)) warning(`${key}.zipCode`, 'zipForeign');
    else error(`${key}.zipCode`, 'zipFormat');
  }

  if (filled(x.mobile) && !isNA(x.mobile) && !isMobile(x.mobile)) error('mobile', 'mobileFormat');
  if (filled(x.telephone) && !isNA(x.telephone) && !isTelephone(x.telephone))
    error('telephone', 'telephoneFormat');
  if (filled(x.email) && !isNA(x.email) && !isEmail(x.email)) error('email', 'emailFormat');

  return issues;
}
