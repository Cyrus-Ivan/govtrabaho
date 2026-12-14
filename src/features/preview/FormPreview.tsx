import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Loader2, Maximize2, Minus, Plus } from 'lucide-react';
import '@fontsource/arimo/latin-400.css';
import '@fontsource/arimo/latin-700.css';
import '@fontsource/arimo/latin-400-italic.css';
import { loadLayout, type Layout } from '@/forms/layouts';
import { toRenderModel } from '@/forms/render/model';
import { placePage } from '@/forms/render/placement';
import { VERSION_INFO } from '@/forms/versions';
import { useAssetUrls } from '@/lib/useAssetUrls';
import { useSession } from '@/stores/session';
import { FormPage } from './FormPage';

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
/** Space around the paper inside the panel, in CSS px. */
const GUTTER = 16;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * Live preview of the official form pages (plan FR-4.2), drawn from the compiled layout of the
 * selected version and placed on the user's paper size.
 */
export function FormPreview() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const version = profile?.meta.pdsVersion;
  const [loaded, setLoaded] = useState<{ version: string; layout: Layout } | null>(null);
  const [failed, setFailed] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [scrollRef, width] = useWidth<HTMLDivElement>();

  useEffect(() => {
    if (!version) return;
    let live = true;
    loadLayout(version).then(
      (layout) => {
        if (!live) return;
        setLoaded({ version, layout });
        setFailed(false);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [version]);

  const layout = loaded && loaded.version === version ? loaded.layout : null;
  const model = useMemo(
    () => (profile && layout ? toRenderModel(profile, layout) : null),
    [profile, layout],
  );
  const assetUrls = useAssetUrls(profile?.id, [
    profile?.declaration.photoAssetId,
    profile?.declaration.signatureAssetId,
  ]);
  if (!profile) return null;

  const title = VERSION_INFO[profile.meta.pdsVersion].title;
  const total = layout?.pages.length ?? 4;
  const index = Math.min(pageIndex, total - 1);
  const page = layout?.pages[index];
  const placement = page ? placePage(page, profile.meta.paper) : null;
  const fitScale =
    placement && width ? Math.max(0.1, (width - 2 * GUTTER) / placement.paperWidth) : 0;
  const scale = fitScale * zoom;
  const zoomIndex = ZOOMS.indexOf(zoom);

  const iconButton =
    'hover:bg-hover text-strong grid size-9 place-items-center rounded-lg disabled:opacity-40';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-line flex items-center justify-between gap-2 border-b px-2 py-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={iconButton}
            onClick={() => setPageIndex(index - 1)}
            disabled={index === 0}
            aria-label={t('preview.previousPage')}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <span
            className="text-support min-w-20 text-center text-sm tabular-nums"
            aria-live="polite"
          >
            {t('preview.page', { n: index + 1, total })}
          </span>
          <button
            type="button"
            className={iconButton}
            onClick={() => setPageIndex(index + 1)}
            disabled={index >= total - 1}
            aria-label={t('preview.nextPage')}
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={iconButton}
            onClick={() => setZoom(ZOOMS[zoomIndex - 1]!)}
            disabled={zoomIndex <= 0}
            aria-label={t('preview.zoomOut')}
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <span className="text-support w-12 text-center text-sm tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            className={iconButton}
            onClick={() => setZoom(ZOOMS[zoomIndex + 1]!)}
            disabled={zoomIndex >= ZOOMS.length - 1}
            aria-label={t('preview.zoomIn')}
          >
            <Plus className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            className={iconButton}
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
            aria-label={t('preview.fitWidth')}
          >
            <Maximize2 className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        // Focusable so keyboard users can scroll a zoomed page (WCAG 2.1.1).
        tabIndex={0}
        role="region"
        aria-label={t('wizard.previewTitle')}
        className="bg-canvas min-h-0 flex-1 overflow-auto"
        style={{ padding: GUTTER }}
      >
        {failed ? (
          <p className="text-danger-text p-4 text-sm" role="alert">
            {t('preview.failed')}
          </p>
        ) : !layout || !page || !placement || !scale ? (
          <div
            className="text-support flex items-center justify-center gap-2 p-8 text-sm"
            role="status"
          >
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {t('preview.loading')}
          </div>
        ) : (
          <>
            <div
              role="img"
              aria-label={t('preview.pageLabel', { n: index + 1, total, title })}
              data-testid="preview-page"
              className="mx-auto overflow-hidden shadow-md"
              style={{
                position: 'relative',
                width: placement.paperWidth * scale,
                height: placement.paperHeight * scale,
                background: '#fff',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: placement.x * scale,
                  top: placement.y * scale,
                  transform: `scale(${placement.scale * scale})`,
                  transformOrigin: '0 0',
                }}
              >
                <FormPage
                  layout={layout}
                  index={index}
                  render={model?.pages[index]}
                  assetUrls={assetUrls}
                />
              </div>
            </div>
            {placement.clipped && (
              <p className="text-warning-text mt-3 text-center text-sm">{t('preview.clipped')}</p>
            )}
            {model?.notes
              .filter((n) => (n.sheet ?? 'C1') === page.sheet)
              .map((n, i) => (
                <p key={i} className="text-support mt-3 text-center text-sm">
                  {t(`preview.${n.code}` as never, {
                    ...n.params,
                    ...Object.fromEntries(
                      Object.entries(n.labels ?? {}).map(([k, key]) => [k, t(key as never)]),
                    ),
                  })}
                </p>
              ))}
          </>
        )}
      </div>
    </div>
  );
}
