import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { Layout } from '@/forms/layouts/types';
import type { RenderModel } from '@/forms/render/model';
import { placePage } from '@/forms/render/placement';
import type { PaperSettings } from '@/model/paper';
import { PaperPage } from './PaperPage';

/** CSS px per point: 96 px and 72 pt per inch. */
const PX_PER_PT = 96 / 72;

/**
 * The form pages at their real paper size, only visible when printing (see `#print-root` in
 * app.css). Mounting it opens the browser's print dialog once fonts and images are ready;
 * `onDone` fires after the dialog closes.
 */
export function PrintPages({
  layout,
  model,
  paper,
  assetUrls,
  onDone,
}: {
  layout: Layout;
  model: RenderModel | null;
  paper: PaperSettings;
  assetUrls: Record<string, string>;
  onDone: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  const placements = layout.pages.map((p) => placePage(p, paper));
  const first = placements[0]!;
  const widthMm = (first.paperWidth / 72) * 25.4;
  const heightMm = (first.paperHeight / 72) * 25.4;

  useEffect(() => {
    let live = true;
    const style = document.createElement('style');
    style.textContent = `@page { size: ${widthMm.toFixed(2)}mm ${heightMm.toFixed(2)}mm; margin: 0; }`;
    document.head.appendChild(style);
    const finish = () => {
      if (!live) return;
      live = false;
      done.current();
    };
    window.addEventListener('afterprint', finish);

    void (async () => {
      await document.fonts?.ready;
      const images = Array.from(root.current?.querySelectorAll('img') ?? []);
      await Promise.all(images.map((img) => img.decode().catch(() => undefined)));
      if (!live) return;
      window.print();
    })();

    return () => {
      live = false;
      window.removeEventListener('afterprint', finish);
      style.remove();
    };
  }, [widthMm, heightMm]);

  return createPortal(
    <div id="print-root" ref={root} aria-hidden>
      {layout.pages.map((_, i) => (
        <PaperPage
          key={i}
          className="print-page"
          layout={layout}
          index={i}
          render={model?.pages[i]}
          assetUrls={assetUrls}
          placement={placements[i]!}
          scale={PX_PER_PT}
        />
      ))}
    </div>,
    document.body,
  );
}
