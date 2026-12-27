import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import { isInAppBrowser } from '@/session/fileSystem';

/** Beside downloads: the browser inside Facebook, Messenger and similar apps often blocks them. */
export function InAppBrowserNote() {
  const { t } = useTranslation();
  if (!isInAppBrowser()) return null;
  return (
    <p className="bg-warning-weak text-strong flex gap-2 rounded-lg p-3 text-sm">
      <ExternalLink className="text-warning-text mt-0.5 size-4 shrink-0" aria-hidden />
      {t('file.inAppBrowser')}
    </p>
  );
}
