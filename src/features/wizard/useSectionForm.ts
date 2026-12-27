import { useMemo } from 'react';
import type { Issue } from '@/forms/validate/types';
import type { Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import { useFieldIssues } from './useFieldIssues';

/**
 * What every wizard section needs: the active profile, `update` (autosaved), and `bind(path)`
 * giving a field its error/warning and blur handler from the section's validator.
 * `section` is the profile key the validator's issue paths start with (e.g. "personal"); pass ''
 * for a step that spans several keys, and bind full paths (e.g. "declaration.dateAccomplished").
 */
export function useSectionForm(validate: (p: Profile) => Issue[], section: string) {
  const profile = useSession((s) => s.profile);
  const update = useSession((s) => s.update);
  const issues = useMemo(() => (profile ? validate(profile) : []), [profile, validate]);
  const { bind } = useFieldIssues(issues, section ? `${section}.` : '');
  return { profile, update, bind };
}
