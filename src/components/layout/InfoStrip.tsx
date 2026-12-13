import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';

export function InfoStrip() {
  const { t } = useTranslation();
  return (
    <div className="bg-kapwa-brand-950 text-xs text-white/90">
      <div className="container-page flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-0.5 py-1">
        <p className="flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
          {t('strip.text')}
        </p>
        <p className="hidden text-white/70 sm:block">{t('strip.disclaimer')}</p>
      </div>
    </div>
  );
}
