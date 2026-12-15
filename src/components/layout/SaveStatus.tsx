import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle2, FileCheck2, FileWarning, Loader2 } from 'lucide-react';
import { requestSave } from '@/stores/fileUi';
import { useSession } from '@/stores/session';
import { cn } from '@/lib/cn';

/**
 * Two indicators (plan FR-7.4): saved in this browser (automatic), and saved to a .govtrabaho file.
 * The file indicator doubles as a Save button.
 */
export function SaveStatus() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const saveState = useSession((s) => s.saveState);
  const file = useSession((s) => s.file);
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
            text: t('status.savedBrowser'),
            tone: 'text-success-text',
          };

  const fileText = !file
    ? t('file.notSaved')
    : fileDirty
      ? t('file.unsavedIn', { name: file.name })
      : t('file.savedIn', { name: file.name });

  return (
    <div className="flex items-center gap-1 text-sm sm:gap-2">
      <span
        role="status"
        aria-live="polite"
        className={cn('flex items-center gap-1.5 px-1', device.tone)}
        title={device.text}
      >
        {device.icon}
        <span className="sr-only xl:not-sr-only">{device.text}</span>
      </span>
      <button
        type="button"
        onClick={() => requestSave('save')}
        title={fileText}
        aria-label={`${fileText}. ${t('file.save')}`}
        data-testid="file-status"
        className={cn(
          'hover:bg-hover flex min-h-10 max-w-52 items-center gap-1.5 rounded-lg px-2',
          fileDirty ? 'text-warning-text' : 'text-success-text',
        )}
      >
        {fileDirty ? (
          <FileWarning className="size-4 shrink-0" aria-hidden />
        ) : (
          <FileCheck2 className="size-4 shrink-0" aria-hidden />
        )}
        <span className="hidden truncate md:inline">{file ? file.name : t('file.notSaved')}</span>
        {file && fileDirty && (
          <span aria-hidden className="hidden md:inline">
            ●
          </span>
        )}
      </button>
    </div>
  );
}
