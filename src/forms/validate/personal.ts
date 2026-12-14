import type { Profile } from '@/model/profile';
import { todayIso } from '@/lib/dates';
import { digitsOnly, filled, isEmail, isPhMobile, isTelephone, issueCollector } from './rules';
import type { Issue } from './types';

export type PersonalIssueCode =
  | 'heightRange'
  | 'weightRange'
  | 'mobileFormat'
  | 'emailFormat'
  | 'digits16'
  | 'tinFormat'
  | 'zipFormat'
  | 'civilStatusOther'
  | 'dualBy'
  | 'dualCountry';

/**
 * Section I checks (plan §5.7 layers 1–2): formats and cross-field rules. Empty fields are not
 * reported here; completeness is shown by section progress and, later, the Review screen.
 */
export function validatePersonal(p: Profile, today: string = todayIso()): Issue[] {
  const x = p.personal;
  const { issues, error } = issueCollector('personal');

  if (x.birthDate && x.birthDate > today) error('birthDate', 'dateFuture');
  if (x.heightM !== null && (x.heightM < 0.5 || x.heightM > 2.5)) error('heightM', 'heightRange');
  if (x.weightKg !== null && (x.weightKg < 2 || x.weightKg > 300)) error('weightKg', 'weightRange');

  if (x.civilStatus === 'other' && !filled(x.civilStatusOther))
    error('civilStatusOther', 'civilStatusOther');

  if (x.citizenship.type === 'dual') {
    if (!x.citizenship.dualBy) error('citizenship.dualBy', 'dualBy');
    if (!x.citizenship.country) error('citizenship.country', 'dualCountry');
  }

  if (x.ids.philsys && !/^\d{16}$/.test(digitsOnly(x.ids.philsys)))
    error('ids.philsys', 'digits16');
  if (x.ids.tin && !/^\d{9}(\d{3})?$/.test(digitsOnly(x.ids.tin))) error('ids.tin', 'tinFormat');

  for (const key of ['residentialAddress', 'permanentAddress'] as const) {
    if (key === 'permanentAddress' && x.permanentSameAsResidential) continue;
    const zip = x[key].zipCode.trim();
    if (zip && !/^\d{4}$/.test(zip)) error(`${key}.zipCode`, 'zipFormat');
  }

  if (filled(x.mobile) && !isPhMobile(x.mobile)) error('mobile', 'mobileFormat');
  if (filled(x.telephone) && !isTelephone(x.telephone)) error('telephone', 'telephoneFormat');
  if (filled(x.email) && !isEmail(x.email)) error('email', 'emailFormat');

  return issues;
}
