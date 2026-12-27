import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSession } from '@/stores/session';

/**
 * Shown when another tab changed or removed this document while it was being edited here. Saving
 * stops until the user picks, so neither tab's work is lost.
 */
export function TabConflictBanner({ step }: { step: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const conflict = useSession((s) => s.conflict);
  const loadStored = useSession((s) => s.loadStored);
  const keepAsCopy = useSession((s) => s.keepAsCopy);
  if (!conflict) return null;

  const keep = async () => {
    const id = await keepAsCopy();
    if (id) await navigate({ to: '/pds/d/$docId/$step', params: { docId: id, step } });
  };

  return (
    <div
      role="alert"
      className="border-warning-text bg-warning-weak mb-6 grid grid-cols-1 gap-3 rounded-xl border p-4"
    >
      <div className="flex gap-3">
        <TriangleAlert className="text-warning-text mt-0.5 size-5 shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">{t(`tabs.${conflict}_title`)}</p>
          <p className="text-sm">{t(`tabs.${conflict}_body`)}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => void keep()}>
          {t('tabs.keep')}
        </Button>
        {conflict === 'changed' && (
          <Button size="sm" variant="outline" onClick={() => void loadStored()}>
            {t('tabs.load')}
          </Button>
        )}
      </div>
    </div>
  );
}
