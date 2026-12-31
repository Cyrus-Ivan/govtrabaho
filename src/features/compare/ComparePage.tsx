import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Columns3, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { inputClass } from '@/components/form/Field';
import { ToolHeader } from '@/components/layout/ToolHeader';
import { BackHome } from '@/features/pages/BackHome';
import '@/i18n/dialogs';
import '@/i18n/form';
import { cn } from '@/lib/cn';
import { askPassphrase, requestOpen, useFileUi } from '@/stores/fileUi';
import type { StepId } from '@/features/wizard/steps';
import { CompareTable } from './CompareTable';
import { byName, loadFiles, type ComparedFile, type NotAdded } from './loadFiles';
import { compareSections } from './rows';

/**
 * Compare: .govtrabaho files side by side, such as versions of one PDS or several people's. One row
 * of the form, such as work experience, reads across all of them. It only shows what the files say;
 * it does not rate them. By design the files stay in memory and are forgotten when the page is left.
 */
export function ComparePage() {
  const { t, i18n } = useTranslation();
  const [files, setFiles] = useState<ComparedFile[]>([]);
  const [notAdded, setNotAdded] = useState<NotAdded[]>([]);
  const [section, setSection] = useState<StepId | 'all'>('all');
  const setTakeFiles = useFileUi((s) => s.setTakeFiles);
  /** The files on the page, up to date while others are still being read. */
  const known = useRef(new Set<string>());
  const queue = useRef(Promise.resolve());
  const left = useRef(false);

  const add = useCallback((picked: File[]) => {
    // Files dropped while others are being read wait for them: one passphrase question at a time.
    queue.current = queue.current.then(async () => {
      const { setBusy } = useFileUi.getState();
      setBusy(true);
      try {
        const skipped = await loadFiles(
          picked,
          known.current,
          (name, attempt) => (left.current ? Promise.resolve(null) : askPassphrase(name, attempt)),
          (file) => {
            known.current.add(file.fingerprint);
            setFiles((list) => [...list, file]);
          },
        );
        // Not entering a passphrase was the user's own choice.
        setNotAdded(skipped.filter((n) => n.reason !== 'cancelled'));
      } finally {
        setBusy(false);
      }
    });
  }, []);

  // Files opened or dropped here are added to the page instead of opening in the editor.
  useEffect(() => {
    left.current = false;
    setTakeFiles(add);
    return () => {
      left.current = true;
      setTakeFiles(null);
      // No more questions about files nobody is waiting for.
      const { dialog, close } = useFileUi.getState();
      if (dialog?.kind === 'passphrase') close();
    };
  }, [add, setTakeFiles]);

  const remove = (key: string) => {
    const gone = files.find((a) => a.key === key);
    if (gone) known.current.delete(gone.fingerprint);
    setFiles((list) => list.filter((a) => a.key !== key));
  };

  const sorted = useMemo(
    () => [...files].sort((a, b) => byName(a, b, i18n.language)),
    [files, i18n.language],
  );
  const sections = useMemo(() => compareSections(t), [t]);
  const shown = useMemo(
    () => (section === 'all' ? sections : sections.filter((s) => s.id === section)),
    [sections, section],
  );
  const options = [{ id: 'all' as const, title: t('compare.all') }, ...sections];
  const empty = files.length === 0;

  const addButton = (
    <Button onClick={() => requestOpen()} leftIcon={<Plus className="size-5" aria-hidden />}>
      {t('compare.add')}
    </Button>
  );

  return (
    <>
      <ToolHeader title={t('nav.compare')} container="w-full px-4 sm:px-6" />
      <main
        className={cn(
          'mx-auto flex w-full flex-1 flex-col gap-3 px-4 py-4 sm:px-6',
          // The table fills the rest of the screen and scrolls by itself, so the names stay in view.
          !empty && 'h-[calc(100dvh-3.5rem-1px)] flex-none sm:h-[calc(100dvh-4rem-1px)]',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <BackHome section="compare" className="mb-0" />
          {!empty && (
            <div className="flex items-center gap-3">
              <p className="text-support text-sm max-sm:sr-only" role="status">
                {t('compare.count', { n: files.length })}
              </p>
              {addButton}
            </div>
          )}
        </div>

        {notAdded.length > 0 && (
          <div
            role="alert"
            className="bg-warning-weak text-strong flex items-start gap-2 rounded-lg p-3 text-sm"
          >
            <AlertTriangle className="text-warning-text mt-0.5 size-4 shrink-0" aria-hidden />
            <div className="max-h-32 min-w-0 flex-1 overflow-y-auto">
              <p className="font-semibold">{t('compare.notAdded')}</p>
              <ul>
                {notAdded.map((n, i) => (
                  <li key={i} className="wrap-anywhere">
                    <span className="font-medium">{n.fileName}</span>:{' '}
                    {n.reason === 'duplicate'
                      ? t('compare.duplicate')
                      : t(`file.error_${n.reason}`)}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setNotAdded([])}
              aria-label={t('file.nudge_dismiss')}
              className="hover:bg-hover -m-1.5 grid size-10 shrink-0 place-items-center rounded-lg"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}

        {empty ? (
          <div className="border-line-strong mx-auto my-auto grid w-full max-w-2xl justify-items-center gap-3 rounded-xl border border-dashed p-6 text-center sm:p-10">
            <Columns3 className="text-support size-10" aria-hidden />
            <h2 className="text-lg font-semibold">{t('compare.emptyTitle')}</h2>
            <p className="text-support">{t('compare.emptyBody')}</p>
            {addButton}
            {/* Only where files are picked with a mouse and a keyboard. */}
            <p className="text-support text-sm pointer-coarse:hidden">{t('compare.several')}</p>
            <p className="text-support text-sm">{t('compare.private')}</p>
          </div>
        ) : (
          <>
            <label className="flex items-center gap-3 text-sm font-semibold lg:hidden">
              {t('compare.show')}
              <select
                value={section}
                onChange={(e) => setSection(e.target.value as StepId | 'all')}
                className={cn(inputClass, 'min-w-0 flex-1')}
              >
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>
            </label>
            <div
              role="group"
              aria-label={t('compare.show')}
              className="hidden flex-wrap gap-1.5 lg:flex"
            >
              {options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={section === o.id}
                  onClick={() => setSection(o.id)}
                  className={cn(
                    'min-h-9 rounded-full border px-3 text-sm font-medium',
                    section === o.id
                      ? 'bg-brand border-transparent text-white'
                      : 'border-line-strong bg-surface hover:bg-hover',
                  )}
                >
                  {o.title}
                </button>
              ))}
            </div>
            {/* A new section starts at its top. */}
            <CompareTable key={section} files={sorted} sections={shown} onRemove={remove} />
            <p className="text-support text-xs">{t('compare.note')}</p>
          </>
        )}
      </main>
    </>
  );
}
