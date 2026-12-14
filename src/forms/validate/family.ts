import type { Profile } from '@/model/profile';
import { todayIso } from '@/lib/dates';
import { filled, isTelephone, issueCollector } from './rules';
import type { Issue } from './types';

export type FamilyIssueCode = 'childName';

/** Section II checks. Children are addressed by id so issues follow an entry when it is moved. */
export function validateFamily(p: Profile, today: string = todayIso()): Issue[] {
  const f = p.family;
  const { issues, error } = issueCollector('family');

  if (!f.spouse.na && filled(f.spouse.telephone) && !isTelephone(f.spouse.telephone))
    error('spouse.telephone', 'telephoneFormat');

  if (!f.children.na) {
    for (const child of f.children.items) {
      if (child.birthDate && child.birthDate > today)
        error(`children.${child.id}.birthDate`, 'dateFuture');
      if (child.birthDate && !filled(child.fullName))
        error(`children.${child.id}.fullName`, 'childName');
    }
  }
  return issues;
}
