import { useTranslation } from 'react-i18next';
import { DatabaseZap } from 'lucide-react';
import { Button } from './Button';

/** Shown where documents would be when this browser's storage cannot be read. */
export function StorageProblem({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div
      role="alert"
      className="border-line bg-surface mx-auto grid max-w-md justify-items-center gap-4 rounded-xl border p-8 text-center"
    >
      <DatabaseZap className="text-danger-text size-10" aria-hidden />
      <p className="text-xl font-bold">{t('storage.title')}</p>
      <p className="text-support">{t('storage.body')}</p>
      <Button onClick={onRetry}>{t('storage.retry')}</Button>
    </div>
  );
}
