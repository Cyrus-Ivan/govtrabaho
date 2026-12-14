import { isContact } from '@/forms/references';
import type { Profile } from '@/model/profile';
import { todayIso } from '@/lib/dates';
import { filled, issueCollector } from './rules';
import type { Issue } from './types';

export type ReferencesIssueCode = 'referenceName' | 'referenceContact';

/**
 * Items 41–42: references, the government-issued ID and the date accomplished. The step spans two
 * profile keys, so issue paths start with `references.` or `declaration.`.
 */
export function validateReferences(p: Profile, today: string = todayIso()): Issue[] {
  const refs = issueCollector('references');
  p.references.forEach((r, i) => {
    if (!filled(r.name) && (filled(r.address) || filled(r.contact)))
      refs.error(`${i}.name`, 'referenceName');
    if (filled(r.contact) && !isContact(r.contact)) refs.error(`${i}.contact`, 'referenceContact');
  });

  const decl = issueCollector('declaration');
  const d = p.declaration;
  if (d.governmentId.issuedDate && d.governmentId.issuedDate > today)
    decl.error('governmentId.issuedDate', 'dateFuture');
  if (d.dateAccomplished && d.dateAccomplished > today)
    decl.error('dateAccomplished', 'dateFuture');

  return [...refs.issues, ...decl.issues];
}
