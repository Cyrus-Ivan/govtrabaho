import { unlessLeaving } from '@/lib/leaving';
import { lazy, Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FileUp, Loader2 } from 'lucide-react';
import { requestOpen, requestOpenFile, requestSave, useFileUi } from '@/stores/fileUi';

const FileDialogs = lazy(unlessLeaving(() => import('./FileDialogs')));

function hasFiles(e: DragEvent): boolean {
  return Array.from(e.dataTransfer?.types ?? []).includes('Files');
}

/**
 * Always-mounted, lightweight file layer: Ctrl/⌘+O/S/Shift+S, drag-and-drop anywhere,
 * a busy indicator, and the (lazy) Open/Save dialogs.
 */
export function FileLayer() {
  const { t } = useTranslation();
  const dialog = useFileUi((s) => s.dialog);
  const busy = useFileUi((s) => s.busy);
  const dragging = useFileUi((s) => s.dragging);
  const takesFiles = useFileUi((s) => s.takeFiles !== null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 's') {
        e.preventDefault();
        // Ctrl/⌘+S and Ctrl/⌘+Shift+S both save a new file.
        requestSave();
      } else if (key === 'o' && !e.shiftKey) {
        e.preventDefault();
        requestOpen();
      }
    };
    let depth = 0;
    const setDragging = useFileUi.getState().setDragging;
    const onEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth++;
      setDragging(true);
    };
    const onOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    };
    const onLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      const files = Array.from(e.dataTransfer?.files ?? []);
      if (!files[0]) return;
      const { takeFiles } = useFileUi.getState();
      if (takeFiles) takeFiles(files);
      else requestOpenFile(files[0]);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('dragenter', onEnter);
    window.addEventListener('dragover', onOver);
    window.addEventListener('dragleave', onLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('dragenter', onEnter);
      window.removeEventListener('dragover', onOver);
      window.removeEventListener('dragleave', onLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, []);

  return (
    <>
      {dragging && (
        <div
          className="bg-overlay pointer-events-none fixed inset-0 z-[60] grid place-items-center p-6"
          data-testid="drop-overlay"
        >
          <div className="bg-kapwa-brand-900/90 grid max-w-sm justify-items-center gap-3 rounded-2xl border-2 border-dashed border-white p-8 text-center text-white">
            <FileUp className="size-10" aria-hidden />
            <p className="text-lg font-semibold">
              {t(takesFiles ? 'file.dropCompare' : 'file.drop')}
            </p>
          </div>
        </div>
      )}
      {busy && !dialog && (
        <div
          role="status"
          className="bg-surface-bold text-inverse fixed inset-x-0 bottom-24 z-[60] mx-auto flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm shadow-lg lg:bottom-6"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {t('file.busy')}
        </div>
      )}
      {dialog && (
        <Suspense fallback={null}>
          <FileDialogs />
        </Suspense>
      )}
    </>
  );
}
