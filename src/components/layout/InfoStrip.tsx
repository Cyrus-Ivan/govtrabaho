import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';

/**
 * Notice under the site header on the landing page. Its background (the hover surface) is a step
 * darker than the header in light mode and a step lighter in dark mode, so it reads as separate
 * from both the header and the first section.
 */
export function InfoStrip() {
  const { t } = useTranslation();
  return (
    <div className="bg-hover text-strong text-xs">
      <div className="container-page flex h-(--strip-h) items-center justify-between gap-x-4 overflow-hidden whitespace-nowrap">
        <p className="flex min-w-0 items-center gap-1.5">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{t('strip.text')}</span>
        </p>
        <p className="text-support hidden sm:block">{t('strip.disclaimer')}</p>
      </div>
    </div>
  );
}
