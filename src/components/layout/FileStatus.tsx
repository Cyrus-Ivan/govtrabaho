import { useTranslation } from 'react-i18next';
import { AlertCircle, FileCheck2, FilePen, FileWarning } from 'lucide-react';
import { Tooltip } from '@/components/ui/Tooltip';
import { useSession } from '@/stores/session';
import { useFileState } from './useFileState';
import { cn } from '@/lib/cn';

const STATE_STYLE = {
  unsaved: { icon: FileWarning, tone: 'text-warning-text' },
  saved: { icon: FileCheck2, tone: 'text-success-text' },
  changed: { icon: FilePen, tone: 'text-warning-text' },
} as const;

/**
 * Right side of the editor header (plan FR-7.4): a sign and one word for the file state, with the
 * explanation on hover or focus. The Save button beside it opens the Save dialog, which repeats the
 * explanation for touch screens. Saving on this device is shown on wide screens, announced to screen
 * readers everywhere, and shown everywhere when it fails.
 */
export function FileStatus() {
  const { t } = useTranslation();
  const saveState = useSession((s) => s.saveState);
  const state = useFileState();
  if (!state) return null;

  const browserText =
    saveState === 'saving'
      ? t('status.saving')
      : saveState === 'error'
        ? t('status.error')
        : t('status.savedBrowser');
  const { icon: Icon, tone } = STATE_STYLE[state.kind];

  return (
    <div className="flex items-center gap-1 text-sm">
      <span
        role="status"
        aria-live="polite"
        className="text-support sr-only lg:not-sr-only lg:mr-1"
      >
        {browserText}
      </span>
      {saveState === 'error' && (
        <Tooltip content={t('status.errorHint')}>
          {(describedBy) => (
            <span
              tabIndex={0}
              aria-describedby={describedBy}
              className="text-danger-text flex min-h-10 items-center gap-1.5 rounded-lg px-2"
            >
              <AlertCircle className="size-4 shrink-0" aria-hidden />
              <span className="hidden sm:inline">{t('status.errorShort')}</span>
            </span>
          )}
        </Tooltip>
      )}
      <Tooltip content={state.hint}>
        {(describedBy) => (
          // A sign, not a button: Save next to it writes the file.
          <span
            role="img"
            tabIndex={0}
            aria-label={state.label}
            aria-describedby={describedBy}
            data-testid="file-status"
            data-state={state.kind}
            className={cn(
              'focus-visible:outline-line-focus flex min-h-10 cursor-default items-center gap-1.5 rounded-lg px-2 font-medium focus-visible:outline-2',
              tone,
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            <span className="hidden sm:inline" aria-hidden>
              {state.label}
            </span>
          </span>
        )}
      </Tooltip>
    </div>
  );
}
