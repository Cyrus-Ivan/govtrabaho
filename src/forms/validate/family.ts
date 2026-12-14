import type { Profile } from '@/model/profile';
import { todayIso } from '@/lib/dates';
import type { Issue } from './types';

/** Section II checks. Children are addressed by id so issues follow an entry when it is moved. */
export function validateFamily(p: Profile, today: string = todayIso()): Issue[] {
  const f = p.family;
  const issues: Issue[] = [];
  const error = (path: string, code: Issue['code']) =>
    issues.push({ path: `family.${path}`, severity: 'error', code });

  const tel = f.spouse.telephone.trim();
  if (!f.spouse.na && tel && !/^[\d\s()+-]{7,20}$/.test(tel))
    error('spouse.telephone', 'telephoneFormat');

  if (!f.children.na) {
    for (const child of f.children.items) {
      if (child.birthDate && child.birthDate > today)
        error(`children.${child.id}.birthDate`, 'dateFuture');
      if (child.birthDate && !child.fullName.trim())
        error(`children.${child.id}.fullName`, 'childName');
    }
  }
  return issues;
}
