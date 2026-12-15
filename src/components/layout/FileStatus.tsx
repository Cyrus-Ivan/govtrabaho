import { useTranslation } from 'react-i18next';
import { AlertCircle, FileCheck2, FileWarning } from 'lucide-react';
import { requestSave } from '@/stores/fileUi';
import { useSession } from '@/stores/session';
import { cn } from '@/lib/cn';

/**
 * Right side of the editor header (plan FR-7.4). Every change is saved in this browser
 * automatically, so that is only announced to screen readers, and shown when it fails.
 * What is shown is whether the work is in a .govtrabaho file. The indicator doubles as Save.
 */
export function FileStatus() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const saveState = useSession((s) => s.saveState);
  const file = useSession((s) => s.file);
  const fileDirty = useSession((s) => s.fileDirty);
  if (!profile) return null;

  const browserText =
    saveState === 'saving'
      ? t('status.saving')
      : saveState === 'error'
        ? t('status.error')
        : t('status.savedBrowser');

  const fileText = !file
    ? t('file.notSaved')
    : fileDirty
      ? t('file.unsavedIn', { name: file.name })
      : t('file.savedIn', { name: file.name });

  return (
    <div className="flex items-center gap-1 text-sm">
      <span role="status" aria-live="polite" className="sr-only">
        {browserText}
      </span>
      {saveState === 'error' && (
        <span className="text-danger-text flex items-center gap-1.5 px-1" title={browserText}>
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          <span className="hidden lg:inline">{browserText}</span>
        </span>
      )}
      <button
        type="button"
        onClick={() => requestSave('save')}
        title={fileText}
        aria-label={`${fileText}. ${t('file.save')}`}
        data-testid="file-status"
        className={cn(
          'hover:bg-hover flex min-h-10 max-w-60 items-center gap-1.5 rounded-lg px-2',
          fileDirty ? 'text-warning-text' : 'text-success-text',
        )}
      >
        {fileDirty ? (
          <FileWarning className="size-4 shrink-0" aria-hidden />
        ) : (
          <FileCheck2 className="size-4 shrink-0" aria-hidden />
        )}
        <span className="hidden truncate sm:inline">{fileText}</span>
      </button>
    </div>
  );
}
