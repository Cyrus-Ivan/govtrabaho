import type { Profile } from '@/model/profile';
import { todayIso } from '@/lib/dates';
import type { Issue } from './types';

/**
 * Section I checks (plan §5.7 layers 1–2): formats and cross-field rules. Empty fields are not
 * reported here; completeness is shown by section progress and, later, the Review screen.
 */
export function validatePersonal(p: Profile, today: string = todayIso()): Issue[] {
  const x = p.personal;
  const issues: Issue[] = [];
  const error = (path: string, code: Issue['code']) =>
    issues.push({ path: `personal.${path}`, severity: 'error', code });
  const digits = (s: string) => s.replace(/[\s-]/g, '');

  if (x.birthDate && x.birthDate > today) error('birthDate', 'dateFuture');
  if (x.heightM !== null && (x.heightM < 0.5 || x.heightM > 2.5)) error('heightM', 'heightRange');
  if (x.weightKg !== null && (x.weightKg < 2 || x.weightKg > 300)) error('weightKg', 'weightRange');

  if (x.civilStatus === 'other' && !x.civilStatusOther.trim())
    error('civilStatusOther', 'civilStatusOther');

  if (x.citizenship.type === 'dual') {
    if (!x.citizenship.dualBy) error('citizenship.dualBy', 'dualBy');
    if (!x.citizenship.country) error('citizenship.country', 'dualCountry');
  }

  if (x.ids.philsys && !/^\d{16}$/.test(digits(x.ids.philsys))) error('ids.philsys', 'digits16');
  if (x.ids.tin && !/^\d{9}(\d{3})?$/.test(digits(x.ids.tin))) error('ids.tin', 'tinFormat');

  for (const key of ['residentialAddress', 'permanentAddress'] as const) {
    if (key === 'permanentAddress' && x.permanentSameAsResidential) continue;
    const zip = x[key].zipCode.trim();
    if (zip && !/^\d{4}$/.test(zip)) error(`${key}.zipCode`, 'zipFormat');
  }

  const mobile = digits(x.mobile);
  if (mobile && !/^(09\d{9}|\+639\d{9})$/.test(mobile)) error('mobile', 'mobileFormat');
  if (x.telephone.trim() && !/^[\d\s()+-]{7,20}$/.test(x.telephone.trim()))
    error('telephone', 'telephoneFormat');
  if (x.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email.trim()))
    error('email', 'emailFormat');

  return issues;
}
