import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Issue } from '@/forms/validate/types';

/**
 * Shows validation issues next to their fields. Problems already present when the section opens
 * (e.g. from a saved file) show right away; new ones appear once the user leaves the field.
 */
export function useFieldIssues(issues: Issue[], prefix = '') {
  const { t } = useTranslation();
  const [touched, setTouched] = useState<ReadonlySet<string>>(
    () => new Set(issues.map((i) => i.path)),
  );

  const touch = (path: string) => () =>
    setTouched((prev) => (prev.has(path) ? prev : new Set(prev).add(path)));

  const messageFor = (path: string, severity: Issue['severity']) => {
    const issue = issues.find((i) => i.path === path && i.severity === severity);
    return issue && touched.has(path) ? t(`issues.${issue.code}`, issue.params ?? {}) : undefined;
  };

  /** `error`, `warning`, and `onBlur` props for the field bound to `<prefix><path>`. */
  const bind = (path: string) => ({
    error: messageFor(prefix + path, 'error'),
    warning: messageFor(prefix + path, 'warning'),
    onBlur: touch(prefix + path),
  });

  return { bind };
}
