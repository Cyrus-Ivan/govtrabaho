import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';

/** Zoom steps for the + and − buttons, relative to "fit to width" (1). */
export const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
export const MIN_ZOOM = ZOOM_STEPS[0]!;
export const MAX_ZOOM = ZOOM_STEPS[ZOOM_STEPS.length - 1]!;
/** Double-click / double-tap zooms to this level, and back to fit. */
const DOUBLE_CLICK_ZOOM = 2;

const clamp = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

interface Point {
  x: number;
  y: number;
}

/** A point on a page that should stay under the same screen point after zooming. */
interface Anchor {
  page: number;
  fx: number;
  fy: number;
  screen: Point;
}

/** Pages inside the scroll container carry `data-page-index`. */
const pagesIn = (el: HTMLElement) =>
  Array.from(el.querySelectorAll<HTMLElement>('[data-page-index]'));

function anchorAt(container: HTMLElement, screen: Point): Anchor | null {
  const pages = pagesIn(container);
  if (pages.length === 0) return null;
  // The page under the point, or the nearest one vertically.
  let best = pages[0]!;
  let bestDistance = Infinity;
  for (const p of pages) {
    const r = p.getBoundingClientRect();
    const d = screen.y < r.top ? r.top - screen.y : screen.y > r.bottom ? screen.y - r.bottom : 0;
    if (d < bestDistance) {
      best = p;
      bestDistance = d;
    }
  }
  const r = best.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  return {
    page: Number(best.dataset.pageIndex),
    fx: (screen.x - r.left) / r.width,
    fy: (screen.y - r.top) / r.height,
    screen,
  };
}

function centreOf(el: HTMLElement): Point {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function scrollBy(el: HTMLElement, dx: number, dy: number) {
  el.scrollLeft += dx;
  el.scrollTop += dy;
}

const isInteractive = (target: EventTarget | null) =>
  target instanceof Element &&
  !!target.closest('button, a, input, select, textarea, [role="menu"]');

/**
 * Zoom and pan for the full-screen preview, like a document viewer:
 *  - zoom with the buttons, the keyboard (+, −, 0), Ctrl/⌘ + wheel or trackpad pinch, and a
 *    two-finger pinch on touch screens; the point under the cursor or fingers stays put
 *  - double-click (double-tap) zooms in at that point, and back out to fit
 *  - drag with the mouse to pan when the pages are larger than the view; touch scrolls natively
 */
export function useZoomPan(container: HTMLElement | null) {
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const zoomRef = useRef(1);
  const pending = useRef<Anchor | null>(null);

  const zoomTo = useCallback(
    (next: number, at?: Point) => {
      const el = container;
      const z = clamp(next);
      if (Math.abs(z - zoomRef.current) < 1e-4) return;
      if (el) pending.current = anchorAt(el, at ?? centreOf(el));
      zoomRef.current = z;
      setZoom(z);
    },
    [container],
  );

  // After the pages are drawn at the new size, scroll so the anchor is back under the pointer.
  useLayoutEffect(() => {
    const el = container;
    const a = pending.current;
    pending.current = null;
    if (!el || !a) return;
    const page = pagesIn(el).find((p) => Number(p.dataset.pageIndex) === a.page);
    if (!page) return;
    const r = page.getBoundingClientRect();
    scrollBy(el, r.left + a.fx * r.width - a.screen.x, r.top + a.fy * r.height - a.screen.y);
  }, [zoom, container]);

  const zoomIn = useCallback(
    () => zoomTo(ZOOM_STEPS.find((s) => s > zoomRef.current + 1e-3) ?? MAX_ZOOM),
    [zoomTo],
  );
  const zoomOut = useCallback(
    () => zoomTo([...ZOOM_STEPS].reverse().find((s) => s < zoomRef.current - 1e-3) ?? MIN_ZOOM),
    [zoomTo],
  );
  const fit = useCallback(() => zoomTo(1), [zoomTo]);

  // Wheel and touch listeners must be non-passive to stop the browser zooming the whole page.
  useEffect(() => {
    const el = container;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomTo(zoomRef.current * Math.exp(-e.deltaY * 0.01), { x: e.clientX, y: e.clientY });
    };

    let pinch: { distance: number; zoom: number } | null = null;
    const distance = (t: TouchList) =>
      Math.hypot(t[0]!.clientX - t[1]!.clientX, t[0]!.clientY - t[1]!.clientY);
    const middle = (t: TouchList): Point => ({
      x: (t[0]!.clientX + t[1]!.clientX) / 2,
      y: (t[0]!.clientY + t[1]!.clientY) / 2,
    });
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) pinch = { distance: distance(e.touches), zoom: zoomRef.current };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      zoomTo((pinch.zoom * distance(e.touches)) / pinch.distance, middle(e.touches));
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch = null;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('touchcancel', onTouchEnd);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [container, zoomTo]);

  const drag = useRef<{ x: number; y: number; left: number; top: number; id: number } | null>(null);

  const endDrag = (e: PointerEvent<HTMLElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };

  const handlers = {
    onDoubleClick: (e: MouseEvent) => {
      if (isInteractive(e.target)) return;
      const at = { x: e.clientX, y: e.clientY };
      zoomTo(zoomRef.current > 1 + 1e-3 ? 1 : DOUBLE_CLICK_ZOOM, at);
    },
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      const el = e.currentTarget;
      if (e.pointerType !== 'mouse' || e.button !== 0 || isInteractive(e.target)) return;
      const overflows = el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
      if (!overflows) return;
      drag.current = {
        x: e.clientX,
        y: e.clientY,
        left: el.scrollLeft,
        top: el.scrollTop,
        id: e.pointerId,
      };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      // Start panning after a small move, so a click or double-click is not a drag.
      if (!dragging) {
        if (Math.hypot(dx, dy) < 4) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
      }
      e.currentTarget.scrollLeft = d.left - dx;
      e.currentTarget.scrollTop = d.top - dy;
    },
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '+' || e.key === '=') zoomIn();
      else if (e.key === '-' || e.key === '_') zoomOut();
      else if (e.key === '0') fit();
      else return;
      e.preventDefault();
    },
  };

  return { zoom, zoomTo, zoomIn, zoomOut, fit, dragging, handlers };
}
