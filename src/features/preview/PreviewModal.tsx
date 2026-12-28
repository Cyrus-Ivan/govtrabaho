import { useCallback, useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  CaseUpper,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  Files,
  Loader2,
  Maximize2,
  Minus,
  Plus,
  Printer,
  Save,
  StickyNote,
  X,
} from 'lucide-react';
// Every script, each downloaded only when a page has letters from it (₱ is outside the basic one).
import '@fontsource/arimo/400.css';
import '@fontsource/arimo/700.css';
import '@fontsource/arimo/400-italic.css';
import '@fontsource/arimo/700-italic.css';
import { Button } from '@/components/ui/Button';
import {
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/Menu';
import { Modal } from '@/components/ui/Modal';
import { useReturnFocus } from '@/components/ui/useReturnFocus';
import { placePage } from '@/forms/render/placement';
import { VERSION_INFO } from '@/forms/versions';
import { cn } from '@/lib/cn';
import { PAPER_PRESETS, paperDimensionsMm, type PaperPresetId } from '@/model/paper';
import { profileDisplayName } from '@/model/profile';
import { requestSave } from '@/stores/fileUi';
import { usePreviewUi, type PreviewDoc } from '@/stores/previewUi';
import { useSession } from '@/stores/session';
import type { StepId } from '@/features/wizard/steps';
import { stepProgress } from '@/features/wizard/progress';
import { PDS_STEPS, incompleteSteps } from './completeness';
import { PaperPage } from './PaperPage';
import { PrintPages } from './PrintPages';
import { usePreviewData } from './usePreviewData';
import { useZoomPan } from './useZoomPan';

/** Space around the pages, in CSS px. */
const GUTTER = 16;
/** At "fit", pages are as wide as the view, but no wider than this (large screens). */
const MAX_FIT_WIDTH = 900;

type Action = 'print' | 'pdsPdf' | 'wesPdf' | 'both' | 'xlsx' | 'docx';

const barButton =
  'inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-white ' +
  'hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-50 sm:min-h-10';
const pillButton =
  'grid size-11 place-items-center rounded-full text-white hover:bg-white/15 disabled:opacity-40 sm:size-9';

const shortPaperLabel = (id: PaperPresetId) => PAPER_PRESETS[id].label.replace(/\s*\(.*$/, '');

/** Width of an element, kept up to date with a ResizeObserver. */
function useWidth() {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState(0);
  const ref = useCallback((node: HTMLElement | null) => {
    setEl(node);
    if (node) setWidth(node.clientWidth);
  }, []);
  useEffect(() => {
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [el, ref, width] as const;
}

/**
 * Full-screen preview of the official form (plan FR-4.2), like a file preview in a cloud drive:
 * every page stacked for scrolling, zoom and pan, paper size, printing and export. Parts that are
 * still empty are pointed out, but never block printing or exporting.
 */
export function PreviewModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const returnFocus = useReturnFocus();
  const doc = usePreviewUi((s) => s.doc);
  const setDoc = usePreviewUi((s) => s.setDoc);
  const { profile, pds, wes, layout, model, assetUrls, failed } = usePreviewData(doc);
  const setPaperSize = useSession((s) => s.setPaperSize);
  const setUppercase = useSession((s) => s.setUppercase);

  // State, not a ref: the dialog's content mounts after this component, and the hooks need it.
  const [scrollEl, setScrollEl, width] = useWidth();
  const { zoom, zoomIn, zoomOut, fit, dragging, handlers } = useZoomPan(scrollEl);
  const [current, setCurrent] = useState(0);
  const [showMissing, setShowMissing] = useState(false);
  const [confirm, setConfirm] = useState<Action | null>(null);
  const [printing, setPrinting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);

  useEffect(() => {
    if (open)
      void import('@/export/pdf/exportPdf').then((m) => m.preparePdf()).catch(() => undefined);
  }, [open]);

  // The page whose top has passed the middle of the view is the current one.
  const onScroll = useCallback(() => {
    const el = scrollEl;
    if (!el) return;
    const mid = el.getBoundingClientRect().top + el.clientHeight / 2;
    let page = 0;
    el.querySelectorAll<HTMLElement>('[data-page-index]').forEach((p, i) => {
      if (p.getBoundingClientRect().top <= mid) page = i;
    });
    setCurrent(page);
  }, [scrollEl]);

  if (!profile) return null;

  const docName = profileDisplayName(profile, t('file.untitled'));
  const versionInfo =
    VERSION_INFO[doc === 'wes' ? profile.meta.wesVersion : profile.meta.pdsVersion];
  const docLabel = doc === 'wes' ? versionInfo.shortLabel : `PDS ${versionInfo.shortLabel}`;
  const paper = profile.meta.paper;
  const preset = paper.size.preset;
  const paperLabel =
    preset === 'custom'
      ? t('preview.customPaper', paperDimensionsMm(paper.size))
      : shortPaperLabel(preset);
  const caseLabel = t(profile.meta.uppercase ? 'preview.caseUpper' : 'preview.caseTyped');
  const missingWes: StepId[] = (stepProgress(profile, 'wes') ?? 1) < 1 ? ['wes'] : [];
  const missingPds = incompleteSteps(profile);
  const missing = doc === 'wes' ? missingWes : missingPds;
  /** What an action prints or exports decides what is worth a warning, not the form on screen. */
  const missingFor = (action: Action): StepId[] => {
    switch (action) {
      case 'print':
        return missing;
      case 'pdsPdf':
      case 'xlsx':
        return missingPds;
      case 'wesPdf':
      case 'docx':
        return missingWes;
      case 'both':
        return [...missingPds, ...missingWes];
    }
  };
  const partCount = doc === 'wes' ? 1 : PDS_STEPS.length;
  const total = layout?.pages.length ?? 4;
  const placements = layout?.pages.map((p) => placePage(p, paper)) ?? [];
  const paperWidth = placements[0]?.paperWidth ?? 0;
  const fitScale =
    paperWidth && width
      ? Math.max(0.1, Math.min(width - 2 * GUTTER, MAX_FIT_WIDTH) / paperWidth)
      : 0;
  const scale = fitScale * zoom;

  const scrollToPage = (i: number) =>
    scrollEl
      ?.querySelector<HTMLElement>(`[data-page-index="${i}"]`)
      ?.scrollIntoView({ block: 'start', behavior: 'smooth' });

  const goTo = (step: StepId) => {
    onOpenChange(false);
    void navigate({ to: '/pds/d/$docId/$step', params: { docId: profile.id, step } });
  };

  const run = async (action: Action) => {
    setConfirm(null);
    if (action === 'print') {
      setPrinting(true);
      return;
    }
    setExporting(true);
    setExportError(false);
    try {
      if (action === 'pdsPdf' || action === 'wesPdf' || action === 'both') {
        const pdsPart = pds && {
          ...pds,
          title: VERSION_INFO[profile.meta.pdsVersion].title,
        };
        const wesPart = wes && {
          ...wes,
          title: VERSION_INFO[profile.meta.wesVersion].title,
        };
        const parts =
          action === 'both' ? [pdsPart, wesPart] : [action === 'wesPdf' ? wesPart : pdsPart];
        const ready = parts.filter((p): p is NonNullable<typeof p> => !!p);
        if (ready.length !== parts.length) throw new Error('The form is not loaded yet');
        const { exportPdf } = await import('@/export/pdf/exportPdf');
        await exportPdf({
          profile,
          parts: ready,
          doc: action === 'both' ? 'both' : action === 'wesPdf' ? 'wes' : 'pds',
          assetUrls,
        });
      } else if (action === 'xlsx') {
        if (!pds) throw new Error('The form is not loaded yet');
        const { exportXlsx } = await import('@/export/xlsx/exportXlsx');
        await exportXlsx({ profile, ...pds, assetUrls });
      } else {
        const { exportWesDocx } = await import('@/export/docx/exportWesDocx');
        await exportWesDocx({ profile, assetUrls });
      }
    } catch {
      setExportError(true);
    } finally {
      setExporting(false);
    }
  };
  /** Print and export are always allowed; with empty parts, the user confirms first. */
  const request = (action: Action) =>
    missingFor(action).length > 0 ? setConfirm(action) : void run(action);

  const ready = !!layout && !!scale;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-40 bg-black/85" />
        <Dialog.Content
          {...returnFocus}
          className="data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-40 flex flex-col text-white outline-none"
          aria-describedby={undefined}
        >
          {/* Top bar */}
          <div className="pt-safe flex shrink-0 items-center gap-1 bg-black/50 px-1.5 sm:px-3">
            <Dialog.Close className={cn(barButton, 'px-2.5')} aria-label={t('file.close')}>
              <X className="size-5" aria-hidden />
            </Dialog.Close>
            <div className="flex h-14 min-w-0 flex-1 flex-col justify-center px-1">
              <Dialog.Title className="truncate text-sm font-semibold sm:text-base">
                <span className="sr-only">{t('wizard.previewTitle')}: </span>
                {docName}
              </Dialog.Title>
              <p className="truncate text-xs text-white/70">
                {docLabel} · {paperLabel}
              </p>
            </div>

            {/* The Work Experience Sheet always prints as typed. */}
            {doc === 'pds' && (
              <MenuRoot>
                <MenuTrigger
                  className={barButton}
                  aria-label={`${t('preview.letterCase')}: ${caseLabel}`}
                >
                  <CaseUpper className="size-5" aria-hidden />
                  <span className="hidden md:inline">{caseLabel}</span>
                  <ChevronDown className="hidden size-4 text-white/70 md:block" aria-hidden />
                </MenuTrigger>
                <MenuContent align="end">
                  <MenuLabel>{t('preview.letterCase')}</MenuLabel>
                  <MenuRadioGroup
                    value={profile.meta.uppercase ? 'upper' : 'typed'}
                    onValueChange={(v) => setUppercase(v === 'upper')}
                  >
                    <MenuRadioItem value="upper">{t('preview.caseUpper')}</MenuRadioItem>
                    <MenuRadioItem value="typed">{t('preview.caseTyped')}</MenuRadioItem>
                  </MenuRadioGroup>
                </MenuContent>
              </MenuRoot>
            )}

            <MenuRoot>
              <MenuTrigger
                className={barButton}
                aria-label={`${t('preview.paperSize')}: ${paperLabel}`}
              >
                <StickyNote className="size-5" aria-hidden />
                <span className="hidden md:inline">{paperLabel}</span>
                <ChevronDown className="hidden size-4 text-white/70 md:block" aria-hidden />
              </MenuTrigger>
              <MenuContent align="end">
                <MenuLabel>{t('preview.paperSize')}</MenuLabel>
                <MenuRadioGroup
                  value={preset}
                  onValueChange={(v) => {
                    if (v !== 'custom') setPaperSize({ preset: v as PaperPresetId });
                  }}
                >
                  {(Object.keys(PAPER_PRESETS) as PaperPresetId[]).map((id) => (
                    <MenuRadioItem key={id} value={id}>
                      {PAPER_PRESETS[id].label}
                    </MenuRadioItem>
                  ))}
                  {preset === 'custom' && (
                    <MenuRadioItem value="custom" disabled>
                      {paperLabel}
                    </MenuRadioItem>
                  )}
                </MenuRadioGroup>
              </MenuContent>
            </MenuRoot>

            <button
              type="button"
              className={barButton}
              onClick={() => request('print')}
              disabled={!ready || printing}
              aria-label={t('preview.print')}
            >
              <Printer className="size-5" aria-hidden />
              <span className="hidden sm:inline">{t('preview.print')}</span>
            </button>

            <MenuRoot>
              <MenuTrigger
                className={barButton}
                disabled={!ready || exporting}
                aria-label={exporting ? t('preview.exporting') : t('preview.export')}
              >
                {exporting ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden />
                ) : (
                  <Download className="size-5" aria-hidden />
                )}
                <span className="hidden sm:inline">{t('preview.export')}</span>
              </MenuTrigger>
              <MenuContent align="end">
                <MenuLabel>{t('preview.docPds')}</MenuLabel>
                <MenuItem
                  icon={<FileSpreadsheet />}
                  hint={profile.meta.pdsVersion === 'pds-2026' ? t('preview.toSubmit') : undefined}
                  onSelect={() => request('xlsx')}
                >
                  {t('preview.exportExcel')}
                </MenuItem>
                <MenuItem icon={<FileDown />} onSelect={() => request('pdsPdf')}>
                  {t('preview.exportPdsPdf')}
                </MenuItem>
                <MenuLabel>{t('preview.docWes')}</MenuLabel>
                <MenuItem icon={<FileText />} onSelect={() => request('docx')}>
                  {t('preview.exportWord')}
                </MenuItem>
                <MenuItem icon={<FileDown />} onSelect={() => request('wesPdf')}>
                  {t('preview.exportWesPdf')}
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon={<Files />} onSelect={() => request('both')}>
                  {t('preview.exportBoth')}
                </MenuItem>
                <MenuItem icon={<Save />} onSelect={() => requestSave()}>
                  {t('preview.exportFile')}
                </MenuItem>
              </MenuContent>
            </MenuRoot>
          </div>

          {/* Which form to show. */}
          <div
            role="group"
            aria-label={t('preview.documents')}
            className="flex shrink-0 justify-center gap-1 bg-black/50 px-2 pb-2"
          >
            {(['pds', 'wes'] as PreviewDoc[]).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={doc === id}
                onClick={() => {
                  setDoc(id);
                  setCurrent(0);
                  if (scrollEl) scrollEl.scrollTop = 0;
                }}
                className={cn(
                  'min-h-11 rounded-full px-4 text-sm font-semibold sm:min-h-9',
                  doc === id ? 'bg-white text-black' : 'text-white hover:bg-white/15',
                )}
              >
                {id === 'pds' ? t('preview.docPds') : t('preview.docWes')}
              </button>
            ))}
          </div>

          {/* Parts still empty: a reminder, never a block. */}
          {missing.length > 0 && (
            <div className="bg-warning-weak text-warning-text shrink-0 px-3 py-2 text-sm sm:px-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 shrink-0" aria-hidden />
                <p className="min-w-0 flex-1">
                  {t('preview.incomplete', { count: missing.length, total: partCount })}
                </p>
                <button
                  type="button"
                  className="min-h-9 shrink-0 rounded-md px-2 font-semibold underline-offset-2 hover:underline"
                  aria-expanded={showMissing}
                  aria-controls="preview-missing"
                  onClick={() => setShowMissing((v) => !v)}
                >
                  {showMissing ? t('preview.incompleteHide') : t('preview.incompleteShow')}
                </button>
              </div>
              {showMissing && (
                <div id="preview-missing" className="pt-1 pb-1">
                  <p className="mb-1">{t('preview.incompleteHint')}</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {missing.map((step) => (
                      <li key={step}>
                        <button
                          type="button"
                          onClick={() => goTo(step)}
                          className="border-warning-text/40 hover:bg-warning-text/10 min-h-9 rounded-full border px-3 font-semibold"
                        >
                          {t(`steps.${step}.title`)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          {exportError && (
            <p role="alert" className="bg-danger-weak text-danger-text shrink-0 px-4 py-2 text-sm">
              {t('preview.exportFailed')}
            </p>
          )}

          {/* Pages */}
          <div className="relative min-h-0 flex-1">
            <div
              ref={setScrollEl}
              // Focusable so keyboard users can scroll and zoom (WCAG 2.1.1).
              tabIndex={0}
              role="region"
              aria-label={t('wizard.previewTitle')}
              className={cn(
                'absolute inset-0 overflow-auto outline-none select-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-inset',
                dragging ? 'cursor-grabbing' : zoom > 1 && 'cursor-grab',
              )}
              style={{ touchAction: 'pan-x pan-y' }}
              onScroll={onScroll}
              {...handlers}
            >
              {failed ? (
                <p className="p-6 text-center text-sm" role="alert">
                  {t('preview.failed')}
                </p>
              ) : !ready ? (
                <div className="flex items-center justify-center gap-2 p-10 text-sm" role="status">
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  {t('preview.loading')}
                </div>
              ) : (
                <div
                  className="flex w-max min-w-full flex-col items-center gap-6"
                  style={{ padding: GUTTER, paddingBottom: 96 }}
                >
                  {layout.pages.map((page, i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <PaperPage
                        data-page-index={i}
                        role="img"
                        aria-label={t('preview.pageLabel', {
                          n: i + 1,
                          total,
                          title: versionInfo.title,
                        })}
                        data-testid="preview-page"
                        className="shadow-xl"
                        layout={layout}
                        index={i}
                        render={model?.pages[i]}
                        assetUrls={assetUrls}
                        placement={placements[i]!}
                        scale={scale}
                      />
                      {placements[i]!.clipped && (
                        <p className="text-center text-sm text-amber-300">{t('preview.clipped')}</p>
                      )}
                      {model?.notes
                        .filter((n) => (n.sheet ?? 'C1') === page.sheet)
                        .map((n, j) => (
                          <p
                            key={j}
                            className="text-center text-sm text-white/80"
                            style={{ maxWidth: Math.max(280, placements[i]!.paperWidth * scale) }}
                          >
                            {t(`preview.${n.code}` as never, {
                              ...n.params,
                              ...Object.fromEntries(
                                Object.entries(n.labels ?? {}).map(([k, key]) => [
                                  k,
                                  t(key as never),
                                ]),
                              ),
                            })}
                          </p>
                        ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Page and zoom controls */}
            {ready && (
              <div className="pb-safe pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-2">
                <div className="pointer-events-auto flex items-center gap-0.5 rounded-full bg-neutral-900/90 px-1.5 py-1 shadow-lg ring-1 ring-white/10">
                  <button
                    type="button"
                    className={pillButton}
                    onClick={() => scrollToPage(current - 1)}
                    disabled={current === 0}
                    aria-label={t('preview.previousPage')}
                  >
                    <ChevronLeft className="size-4" aria-hidden />
                  </button>
                  <span
                    className="min-w-20 text-center text-sm tabular-nums"
                    aria-live="polite"
                    data-testid="preview-page-indicator"
                  >
                    {t('preview.page', { n: current + 1, total })}
                  </span>
                  <button
                    type="button"
                    className={pillButton}
                    onClick={() => scrollToPage(current + 1)}
                    disabled={current >= total - 1}
                    aria-label={t('preview.nextPage')}
                  >
                    <ChevronRight className="size-4" aria-hidden />
                  </button>
                  <span className="mx-1 h-5 w-px bg-white/20" aria-hidden />
                  <button
                    type="button"
                    className={pillButton}
                    onClick={zoomOut}
                    disabled={zoom <= 0.5 + 1e-3}
                    aria-label={t('preview.zoomOut')}
                  >
                    <Minus className="size-4" aria-hidden />
                  </button>
                  <span
                    className="w-12 text-center text-sm tabular-nums"
                    data-testid="preview-zoom"
                  >
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    className={pillButton}
                    onClick={zoomIn}
                    disabled={zoom >= 4 - 1e-3}
                    aria-label={t('preview.zoomIn')}
                  >
                    <Plus className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={cn(pillButton, 'hidden sm:grid')}
                    onClick={fit}
                    disabled={Math.abs(zoom - 1) < 1e-3}
                    aria-label={t('preview.fitWidth')}
                  >
                    <Maximize2 className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
            )}
          </div>

          <Modal
            open={confirm !== null}
            onOpenChange={(o) => !o && setConfirm(null)}
            title={t('preview.confirmTitle')}
            closeLabel={t('file.close')}
          >
            <p className="text-support text-sm">{t('preview.confirmLead')}</p>
            <ul className="mt-3 grid gap-1 text-sm">
              {(confirm ? missingFor(confirm) : []).map((step) => (
                <li key={step} className="flex items-center gap-2">
                  <FileText className="text-support size-4 shrink-0" aria-hidden />
                  {t(`steps.${step}.title`)}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirm(null)}>
                {t('preview.goBack')}
              </Button>
              <Button onClick={() => confirm && void run(confirm)}>
                {confirm === 'print' ? t('preview.printAnyway') : t('preview.exportAnyway')}
              </Button>
            </div>
          </Modal>

          {printing && layout && (
            <PrintPages
              layout={layout}
              model={model}
              paper={paper}
              assetUrls={assetUrls}
              onDone={() => setPrinting(false)}
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
