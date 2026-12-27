import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import {
  clampCrop,
  cropRect,
  imagePlacement,
  initialCrop,
  MAX_ZOOM,
  panCrop,
  PHOTO_ASPECT,
  renderPhoto,
  zoomCrop,
  type CropState,
} from '@/lib/images';

/** Frame size on screen, in CSS px (portrait 3.5:4.5). */
const FRAME_W = 240;
const FRAME_H = Math.round(FRAME_W / PHOTO_ASPECT);
const KEY_STEP = 8;
const ZOOM_STEP = 1.1;

/**
 * Crop a photo (give it a new `key` for each new source) to the passport frame (3.5:4.5). Drag or arrow keys move; slider, pinch, wheel,
 * or +/− zoom. Calls `onDone` with the cropped JPEG.
 */
export function PhotoCropper({
  source,
  onDone,
  onCancel,
  onError,
}: {
  source: Blob;
  onDone: (blob: Blob) => Promise<void>;
  onCancel: () => void;
  onError: () => void;
}) {
  const { t } = useTranslation();
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState<CropState | null>(null);
  const [busy, setBusy] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());

  // The image element shows the picked file through an object URL, revoked when done.
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    const u = URL.createObjectURL(source);
    img.src = u;
    return () => URL.revokeObjectURL(u);
  }, [source]);

  // Wheel zoom needs a non-passive listener to stop the page from scrolling.
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !size) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.002);
      setCrop((c) => c && zoomCrop(size.w, size.h, PHOTO_ASPECT, c, c.zoom * factor));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [size]);

  const ready = size && crop;
  const rect = ready ? cropRect(size.w, size.h, PHOTO_ASPECT, crop) : null;
  const place = ready && rect ? imagePlacement(size.w, size.h, rect, FRAME_W) : null;

  const pan = (dx: number, dy: number) =>
    size && setCrop((c) => c && panCrop(size.w, size.h, PHOTO_ASPECT, c, dx, dy, FRAME_W));
  const zoomTo = (z: number) =>
    size && setCrop((c) => c && zoomCrop(size.w, size.h, PHOTO_ASPECT, c, z));

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const map = pointers.current;
    const prev = map.get(e.pointerId);
    if (!prev || !size) return;
    const next = { x: e.clientX, y: e.clientY };
    if (map.size === 1) {
      pan(next.x - prev.x, next.y - prev.y);
    } else if (map.size === 2) {
      const other = [...map.entries()].find(([id]) => id !== e.pointerId)![1];
      const before = Math.hypot(prev.x - other.x, prev.y - other.y);
      const after = Math.hypot(next.x - other.x, next.y - other.y);
      if (before > 0)
        setCrop((c) => c && zoomCrop(size.w, size.h, PHOTO_ASPECT, c, (c.zoom * after) / before));
      pan((next.x - prev.x) / 2, (next.y - prev.y) / 2);
    }
    map.set(e.pointerId, next);
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => pointers.current.delete(e.pointerId);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? KEY_STEP * 4 : KEY_STEP;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[e.key];
    if (move) pan(move[0], move[1]);
    else if (e.key === '+' || e.key === '=') zoomTo((crop?.zoom ?? 1) * ZOOM_STEP);
    else if (e.key === '-' || e.key === '_') zoomTo((crop?.zoom ?? 1) / ZOOM_STEP);
    else return;
    e.preventDefault();
  };

  const finish = async () => {
    if (!imgRef.current || !rect) return;
    setBusy(true);
    try {
      await onDone(await renderPhoto(imgRef.current, rect));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-w-0 justify-items-center gap-4 @lg:col-span-2">
      <div className="w-full">
        <h3 className="font-semibold">{t('signature.cropTitle')}</h3>
        <p className="text-support mt-1 text-sm">{t('signature.cropHint')}</p>
      </div>
      <div
        ref={frameRef}
        role="group"
        tabIndex={0}
        aria-label={t('signature.cropArea')}
        data-testid="photo-crop"
        className="border-line-strong bg-canvas relative cursor-grab touch-none overflow-hidden rounded-sm border outline-offset-4 select-none active:cursor-grabbing"
        style={{ width: FRAME_W + 2, height: FRAME_H + 2 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      >
        <img
          ref={imgRef}
          alt=""
          draggable={false}
          onLoad={(e) => {
            const img = e.currentTarget;
            const s = { w: img.naturalWidth, h: img.naturalHeight };
            if (!s.w || !s.h) return onError();
            setSize(s);
            setCrop(clampCrop(s.w, s.h, PHOTO_ASPECT, initialCrop(s.w, s.h)));
          }}
          onError={onError}
          className="pointer-events-none absolute max-w-none"
          style={
            place
              ? { left: place.x, top: place.y, width: place.w, height: place.h }
              : { visibility: 'hidden' }
          }
        />
        {/* Head-and-shoulders guide. */}
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0"
          width={FRAME_W}
          height={FRAME_H}
          viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
        >
          <ellipse
            cx={FRAME_W / 2}
            cy={FRAME_H * 0.42}
            rx={FRAME_W * 0.3}
            ry={FRAME_H * 0.3}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.85}
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
        </svg>
      </div>
      <label className="flex w-full max-w-xs items-center gap-3 text-sm font-semibold">
        {t('signature.zoom')}
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={crop?.zoom ?? 1}
          disabled={!ready}
          onChange={(e) => zoomTo(Number(e.target.value))}
          className="accent-brand min-h-11 flex-1"
        />
      </label>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={() => void finish()} disabled={!ready || busy}>
          {busy ? t('signature.saving') : t('signature.usePhoto')}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={busy}>
          {t('signature.cancel')}
        </Button>
      </div>
    </div>
  );
}
