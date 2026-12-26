import type { Profile } from '@/model/profile';
import { todayIso } from '@/lib/dates';
import { filled, isNA, isTelephone, issueCollector, pastDateIssues } from './rules';
import type { Issue } from './types';

export type FamilyIssueCode = 'childName' | 'childOlder';

/** Section II checks. Children are addressed by id so issues follow an entry when it is moved. */
export function validateFamily(p: Profile, today: string = todayIso()): Issue[] {
  const f = p.family;
  const { issues, error, warning } = issueCollector('family');

  const { telephone } = f.spouse;
  if (!f.spouse.na && filled(telephone) && !isNA(telephone) && !isTelephone(telephone))
    error('spouse.telephone', 'telephoneFormat');

  if (!f.children.na) {
    for (const child of f.children.items) {
      const path = `children.${child.id}.birthDate`;
      pastDateIssues(child.birthDate, today, path, error);
      const parent = p.personal.birthDate;
      if (child.birthDate && parent && child.birthDate <= parent) warning(path, 'childOlder');
      if (child.birthDate && !filled(child.fullName))
        error(`children.${child.id}.fullName`, 'childName');
    }
  }
  return issues;
}
