import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Eraser, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { smoothStroke, trimToPng, type Point } from '@/lib/images';

const PAD_HEIGHT = 180;
const LINE_WIDTH = 2.5;
const INK = '#111';
/** Export resolution relative to CSS px, so the printed signature stays sharp. */
const EXPORT_SCALE = 3;

function drawStrokes(ctx: CanvasRenderingContext2D, strokes: Point[][], lineWidth: number) {
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const stroke of strokes) {
    const path = smoothStroke(stroke);
    if (!path) continue;
    if (path.curves.length === 0) {
      ctx.beginPath();
      ctx.arc(path.start.x, path.start.y, lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(path.start.x, path.start.y);
    for (const c of path.curves) ctx.quadraticCurveTo(c.cp.x, c.cp.y, c.to.x, c.to.y);
    ctx.stroke();
  }
}

/**
 * Draw a signature with mouse, touch or pen (pointer events). Strokes are smoothed; Undo removes
 * the last one. `onSave` gets a transparent PNG trimmed to the ink and resolves to whether it was
 * stored. A drawing that was not saved yet is saved when the user leaves the section or the page,
 * unless `discard` says it was cancelled.
 */
export function SignaturePad({
  onSave,
  onEmpty,
  discard,
}: {
  onSave: (blob: Blob) => Promise<boolean>;
  onEmpty: () => void;
  discard: RefObject<boolean>;
}) {
  const { t } = useTranslation();
  const hintId = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const drawing = useRef<number | null>(null);
  /** The drawing has strokes that are not saved. */
  const pending = useRef(false);
  const [count, setCount] = useState(0);
  const [width, setWidth] = useState(0);
  const [busy, setBusy] = useState(false);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = globalThis.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawStrokes(ctx, strokes.current, LINE_WIDTH);
  }, []);

  // Size the canvas to its box (and the screen's pixel density).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const measure = () => setWidth(canvas.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width) return;
    const dpr = globalThis.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(PAD_HEIGHT * dpr);
    redraw();
  }, [width, redraw]);

  const point = (e: { clientX: number; clientY: number }): Point => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawing.current = e.pointerId;
    strokes.current.push([point(e)]);
    pending.current = true;
    redraw();
  };
  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (drawing.current !== e.pointerId) return;
    const stroke = strokes.current[strokes.current.length - 1]!;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const ev of events.length ? events : [e]) stroke.push(point(ev));
    redraw();
  };
  const onPointerEnd = (e: PointerEvent<HTMLCanvasElement>) => {
    if (drawing.current !== e.pointerId) return;
    drawing.current = null;
    setCount(strokes.current.length);
  };

  const undo = () => {
    strokes.current.pop();
    pending.current = strokes.current.length > 0;
    setCount(strokes.current.length);
    redraw();
  };
  const clear = () => {
    strokes.current = [];
    pending.current = false;
    setCount(0);
    redraw();
  };

  const save = async () => {
    if (strokes.current.length === 0) return onEmpty();
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(width * EXPORT_SCALE));
    out.height = PAD_HEIGHT * EXPORT_SCALE;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.scale(EXPORT_SCALE, EXPORT_SCALE);
    drawStrokes(ctx, strokes.current, LINE_WIDTH);
    pending.current = false;
    setBusy(true);
    try {
      const blob = await trimToPng(out);
      if (!blob) return onEmpty();
      if (!(await onSave(blob))) pending.current = true;
    } finally {
      setBusy(false);
    }
  };

  const saveLatest = useRef(save);
  useEffect(() => {
    saveLatest.current = save;
  });
  useEffect(() => {
    const saveIfPending = () => {
      if (pending.current && !discard.current) void saveLatest.current();
    };
    const onHide = () => {
      if (document.visibilityState === 'hidden') saveIfPending();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      saveIfPending();
    };
  }, [discard]);

  return (
    <div className="grid grid-cols-1 gap-3">
      <p id={hintId} className="text-support text-sm">
        {t('signature.padHint')}
      </p>
      <div className="relative">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t('signature.padLabel')}
          aria-describedby={hintId}
          data-testid="signature-pad"
          className="border-line-strong block w-full cursor-crosshair touch-none rounded-md border bg-white"
          style={{ height: PAD_HEIGHT }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        />
        {/* Signing line: drawn in CSS so it is not part of the saved image. */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-6 bottom-10 left-6 border-b border-dashed border-neutral-400"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void save()} disabled={count === 0 || busy}>
          {busy ? t('signature.saving') : t('signature.saveSignature')}
        </Button>
        <Button
          variant="outline"
          onClick={undo}
          disabled={count === 0 || busy}
          leftIcon={<Undo2 className="size-4" aria-hidden />}
        >
          {t('signature.undo')}
        </Button>
        <Button
          variant="outline"
          onClick={clear}
          disabled={count === 0 || busy}
          leftIcon={<Eraser className="size-4" aria-hidden />}
        >
          {t('signature.clear')}
        </Button>
      </div>
    </div>
  );
}
