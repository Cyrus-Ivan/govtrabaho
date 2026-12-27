/**
 * Image helpers for the photo and e-signature (PDS item 42). The math is pure and unit-tested;
 * the canvas parts are kept thin.
 */

/** Passport photo, portrait: 3.5 cm wide × 4.5 cm tall. */
export const PHOTO_ASPECT = 3.5 / 4.5;
export const PHOTO_WIDTH = 600;
export const PHOTO_HEIGHT = Math.round(PHOTO_WIDTH / PHOTO_ASPECT); // 771
export const PHOTO_MAX_BYTES = 150 * 1024;
export const MAX_ZOOM = 4;
/** Images the user may pick for the photo or a signature scan. */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
/** Larger source files are refused before decoding (only the cropped result is stored). */
export const MAX_SOURCE_BYTES = 25 * 1024 * 1024;

export type ImageFileProblem = 'wrongType' | 'tooLarge';

/** Why a picked file cannot be used as an image, or null when it can. */
export function imageFileProblem(file: { type: string; size: number }): ImageFileProblem | null {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) return 'wrongType';
  if (file.size > MAX_SOURCE_BYTES) return 'tooLarge';
  return null;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ── Crop ─────────────────────────────────────────────────────────────────────

/** Where the crop frame sits on the source image: its centre (image px) and zoom (1 = largest). */
export interface CropState {
  cx: number;
  cy: number;
  zoom: number;
}

export function initialCrop(iw: number, ih: number): CropState {
  return { cx: iw / 2, cy: ih / 2, zoom: 1 };
}

/** The source rectangle (image px) the frame shows, kept inside the image. */
export function cropRect(iw: number, ih: number, aspect: number, crop: CropState): Rect {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, crop.zoom));
  // At zoom 1 the frame covers the largest rectangle of this aspect that fits in the image.
  const w1 = Math.min(iw, ih * aspect);
  const w = w1 / zoom;
  const h = w / aspect;
  const x = Math.min(iw - w, Math.max(0, crop.cx - w / 2));
  const y = Math.min(ih - h, Math.max(0, crop.cy - h / 2));
  return { x, y, w, h };
}

/** The same crop with its centre and zoom pulled back inside the image. */
export function clampCrop(iw: number, ih: number, aspect: number, crop: CropState): CropState {
  const r = cropRect(iw, ih, aspect, crop);
  return {
    cx: r.x + r.w / 2,
    cy: r.y + r.h / 2,
    zoom: Math.min(MAX_ZOOM, Math.max(1, crop.zoom)),
  };
}

/**
 * Move the image under the frame by (dx, dy) screen px, for a frame `frameWidth` px wide.
 * Dragging the image right shows more of its left side.
 */
export function panCrop(
  iw: number,
  ih: number,
  aspect: number,
  crop: CropState,
  dx: number,
  dy: number,
  frameWidth: number,
): CropState {
  const r = cropRect(iw, ih, aspect, crop);
  const perPx = r.w / frameWidth;
  return clampCrop(iw, ih, aspect, {
    ...crop,
    cx: r.x + r.w / 2 - dx * perPx,
    cy: r.y + r.h / 2 - dy * perPx,
  });
}

/** Change the zoom, keeping the image point under the frame centre in place. */
export function zoomCrop(
  iw: number,
  ih: number,
  aspect: number,
  crop: CropState,
  zoom: number,
): CropState {
  const r = cropRect(iw, ih, aspect, crop);
  return clampCrop(iw, ih, aspect, { cx: r.x + r.w / 2, cy: r.y + r.h / 2, zoom });
}

/** Where to draw the whole image inside a frame `frameWidth` px wide so it shows `rect`. */
export function imagePlacement(iw: number, ih: number, rect: Rect, frameWidth: number): Rect {
  const s = frameWidth / rect.w;
  return { x: -rect.x * s, y: -rect.y * s, w: iw * s, h: ih * s };
}

// ── Background removal and trimming (signature scans) ───────────────────────

export interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/** Brightness at or above `paper` becomes transparent; at or below `ink` stays opaque. */
export const BACKGROUND_THRESHOLDS = { paper: 200, ink: 140 } as const;

const luminance = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

/**
 * Make paper-white pixels transparent and keep the ink, in place. Pixels between the thresholds
 * fade out smoothly so edges stay soft; kept pixels are darkened towards the ink colour so a
 * faint scan still prints clearly.
 */
export function removeBackground(
  px: Pixels,
  { paper, ink }: { paper: number; ink: number } = BACKGROUND_THRESHOLDS,
): Pixels {
  const d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = luminance(d[i]!, d[i + 1]!, d[i + 2]!);
    const keep = lum >= paper ? 0 : lum <= ink ? 1 : (paper - lum) / (paper - ink);
    d[i + 3] = Math.round(d[i + 3]! * keep);
    if (keep > 0) {
      // Darken: scale the colour down by how far it is from paper white.
      const k = Math.min(1, lum / paper) * 0.5;
      d[i] = Math.round(d[i]! * k);
      d[i + 1] = Math.round(d[i + 1]! * k);
      d[i + 2] = Math.round(d[i + 2]! * k);
    }
  }
  return px;
}

/** Bounds of pixels with alpha above `minAlpha`, grown by `pad` px (clamped); null when blank. */
export function inkBounds(px: Pixels, pad = 0, minAlpha = 16): Rect | null {
  const { data, width, height } = px;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3]! > minAlpha) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const x = Math.max(0, x0 - pad);
  const y = Math.max(0, y0 - pad);
  return {
    x,
    y,
    w: Math.min(width - 1, x1 + pad) - x + 1,
    h: Math.min(height - 1, y1 + pad) - y + 1,
  };
}

/** Scale (≤ 1) that fits w × h inside max × max. */
export function fitScale(w: number, h: number, max: number): number {
  return Math.min(1, max / Math.max(w, h));
}

// ── Signature strokes ────────────────────────────────────────────────────────

export interface Point {
  x: number;
  y: number;
}

/**
 * Smooth a stroke into quadratic curves: each input point becomes a control point and the
 * curve passes through the midpoints between neighbours. Returns the start point and segments.
 */
export function smoothStroke(points: Point[]): {
  start: Point;
  curves: Array<{ cp: Point; to: Point }>;
} | null {
  if (points.length === 0) return null;
  const start = points[0]!;
  if (points.length < 3) return { start, curves: points.slice(1).map((p) => ({ cp: p, to: p })) };
  const curves: Array<{ cp: Point; to: Point }> = [];
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]!;
    const n = points[i + 1]!;
    curves.push({ cp: p, to: { x: (p.x + n.x) / 2, y: (p.y + n.y) / 2 } });
  }
  const last = points[points.length - 1]!;
  curves.push({ cp: last, to: last });
  return { start, curves };
}

/** Whether the browser can show a live camera (getUserMedia); otherwise use `<input capture>`. */
export function canUseCamera(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

// ── Canvas (thin) ────────────────────────────────────────────────────────────

/** Decode an image file. Uses an object URL (CSP allows blob: images) and revokes it. */
export function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image-decode'));
    };
    img.src = url;
  });
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), type, quality),
  );
}

function canvas2d(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  return { canvas, ctx };
}

/** The cropped photo as a JPEG of PHOTO_WIDTH × PHOTO_HEIGHT, kept under PHOTO_MAX_BYTES. */
export async function renderPhoto(source: CanvasImageSource, rect: Rect): Promise<Blob> {
  const { canvas, ctx } = canvas2d(PHOTO_WIDTH, PHOTO_HEIGHT);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, rect.x, rect.y, rect.w, rect.h, 0, 0, canvas.width, canvas.height);
  let blob = await canvasToBlob(canvas, 'image/jpeg', 0.85);
  for (const q of [0.75, 0.65, 0.55]) {
    if (blob.size <= PHOTO_MAX_BYTES) break;
    blob = await canvasToBlob(canvas, 'image/jpeg', q);
  }
  return blob;
}

/** Trim a transparent canvas to its ink (with a small margin) and encode it as PNG. */
export async function trimToPng(canvas: HTMLCanvasElement): Promise<Blob | null> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const bounds = inkBounds(px, Math.round(Math.max(canvas.width, canvas.height) * 0.01) + 2);
  if (!bounds) return null;
  const out = canvas2d(bounds.w, bounds.h);
  out.ctx.drawImage(canvas, bounds.x, bounds.y, bounds.w, bounds.h, 0, 0, bounds.w, bounds.h);
  return canvasToBlob(out.canvas, 'image/png');
}

/** Largest side of a processed signature scan, in px. */
export const SIGNATURE_MAX_SIDE = 1200;

/** A photo or scan of a signature: paper removed, trimmed, PNG. Null when no ink was found. */
export async function signatureFromImage(img: HTMLImageElement): Promise<Blob | null> {
  const s = fitScale(img.naturalWidth, img.naturalHeight, SIGNATURE_MAX_SIDE);
  const { canvas, ctx } = canvas2d(img.naturalWidth * s, img.naturalHeight * s);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height);
  removeBackground(px);
  ctx.putImageData(px, 0, 0);
  return trimToPng(canvas);
}
