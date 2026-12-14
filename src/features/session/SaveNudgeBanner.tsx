import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Save, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { requestSave, saveNudgeTip } from '@/stores/fileUi';
import { usePrefs } from '@/stores/prefs';
import { useSession } from '@/stores/session';

/** Show the reminder after this long with changes that are not in a file yet. */
export const NUDGE_DELAY_MS = 3 * 60 * 1000;

/**
 * Gentle reminder to keep a .govtrabaho copy. By design there are no "leave page" pop-ups.
 * Dismissing hides it until the next file save for this PDS.
 */
export function SaveNudgeBanner() {
  const { t } = useTranslation();
  const profileId = useSession((s) => s.profile?.id);
  const fileDirty = useSession((s) => s.fileDirty);
  const dirtySince = useSession((s) => s.dirtySince);
  const dismissedTips = usePrefs((s) => s.dismissedTips);
  const setPrefs = usePrefs((s) => s.set);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  if (!profileId || !fileDirty || dirtySince === null) return null;
  if (now - dirtySince < NUDGE_DELAY_MS) return null;
  if (dismissedTips.includes(saveNudgeTip(profileId))) return null;

  return (
    <aside
      aria-label={t('file.nudge_title')}
      className="border-line-brand bg-brand-weak mb-6 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center"
    >
      <Save className="text-brand-text hidden size-6 shrink-0 sm:block" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t('file.nudge_title')}</p>
        <p className="text-support text-sm">{t('file.nudge_body')}</p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => requestSave('save')}>
          {t('file.nudge_action')}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          aria-label={t('file.nudge_dismiss')}
          onClick={() =>
            setPrefs({ dismissedTips: [...dismissedTips, saveNudgeTip(profileId)].slice(-100) })
          }
        >
          <X className="size-4" aria-hidden />
        </Button>
      </div>
    </aside>
  );
}
