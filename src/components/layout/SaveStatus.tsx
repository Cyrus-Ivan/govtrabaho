import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle2, FileWarning, Loader2 } from 'lucide-react';
import { useSession } from '@/stores/session';

/** "Saved on this device" / unsaved-file indicator (plan FR-7.4). */
export function SaveStatus() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const saveState = useSession((s) => s.saveState);
  const fileDirty = useSession((s) => s.fileDirty);
  if (!profile) return null;

  const device =
    saveState === 'saving'
      ? {
          icon: <Loader2 className="size-4 animate-spin" aria-hidden />,
          text: t('status.saving'),
          tone: 'text-support',
        }
      : saveState === 'error'
        ? {
            icon: <AlertCircle className="size-4" aria-hidden />,
            text: t('status.error'),
            tone: 'text-danger-text',
          }
        : {
            icon: <CheckCircle2 className="size-4" aria-hidden />,
            text: t('status.savedDevice'),
            tone: 'text-success-text',
          };

  return (
    <div className="flex items-center gap-3 text-sm" role="status" aria-live="polite">
      <span className={`flex items-center gap-1.5 ${device.tone}`} title={device.text}>
        {device.icon}
        <span className="sr-only xl:not-sr-only">{device.text}</span>
      </span>
      {fileDirty && (
        <span
          className="text-warning-text hidden items-center gap-1.5 2xl:flex"
          title={t('status.unsavedFile')}
        >
          <FileWarning className="size-4" aria-hidden />
          {t('status.unsavedFile')}
        </span>
      )}
    </div>
  );
}
