import {
  BACKGROUND_THRESHOLDS,
  clampCrop,
  cropRect,
  fitScale,
  imageFileProblem,
  imagePlacement,
  initialCrop,
  inkBounds,
  MAX_ZOOM,
  panCrop,
  PHOTO_ASPECT,
  PHOTO_HEIGHT,
  PHOTO_WIDTH,
  removeBackground,
  smoothStroke,
  zoomCrop,
  type Pixels,
} from './images';

function pixels(width: number, height: number, rgba: [number, number, number, number]): Pixels {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) data.set(rgba, i);
  return { data, width, height };
}
const setPixel = (px: Pixels, x: number, y: number, rgba: number[]) =>
  px.data.set(rgba, (y * px.width + x) * 4);
const alphaAt = (px: Pixels, x: number, y: number) => px.data[(y * px.width + x) * 4 + 3];

describe('photo crop math', () => {
  it('outputs a portrait passport photo of about 600 × 770', () => {
    expect(PHOTO_WIDTH).toBe(600);
    expect(PHOTO_HEIGHT).toBe(771);
    expect(PHOTO_WIDTH / PHOTO_HEIGHT).toBeCloseTo(3.5 / 4.5, 2);
  });

  it('starts with the largest centred 3.5:4.5 frame', () => {
    // Landscape image: full height, centred horizontally.
    const r = cropRect(1600, 900, PHOTO_ASPECT, initialCrop(1600, 900));
    expect(r.h).toBeCloseTo(900);
    expect(r.w).toBeCloseTo(700);
    expect(r.x).toBeCloseTo(450);
    expect(r.y).toBe(0);
    // Tall image: full width.
    const t = cropRect(700, 2000, PHOTO_ASPECT, initialCrop(700, 2000));
    expect(t.w).toBeCloseTo(700);
    expect(t.h).toBeCloseTo(900);
    expect(t.y).toBeCloseTo(550);
  });

  it('keeps the frame inside the image when panning and zooming', () => {
    const start = initialCrop(1600, 900);
    // Drag the image far right: the frame stops at the left edge.
    const left = panCrop(1600, 900, PHOTO_ASPECT, start, 5000, 0, 240);
    expect(cropRect(1600, 900, PHOTO_ASPECT, left).x).toBe(0);
    // A 100 px drag moves the frame by 100 × (frame width in image px / 240).
    const moved = panCrop(1600, 900, PHOTO_ASPECT, start, -100, 0, 240);
    expect(moved.cx - start.cx).toBeCloseTo((100 * 700) / 240);
    // Zoom is limited to 1…MAX_ZOOM, and zooming keeps the centre.
    expect(zoomCrop(1600, 900, PHOTO_ASPECT, start, 0.2).zoom).toBe(1);
    const zoomed = zoomCrop(1600, 900, PHOTO_ASPECT, start, 99);
    expect(zoomed.zoom).toBe(MAX_ZOOM);
    expect(zoomed.cx).toBeCloseTo(800);
    expect(cropRect(1600, 900, PHOTO_ASPECT, zoomed).w).toBeCloseTo(700 / MAX_ZOOM);
  });

  it('pulls an out-of-range centre back after zooming out', () => {
    const crop = clampCrop(1000, 1000, PHOTO_ASPECT, { cx: 990, cy: 10, zoom: 4 });
    const r = cropRect(1000, 1000, PHOTO_ASPECT, crop);
    expect(r.x + r.w).toBeCloseTo(1000);
    expect(r.y).toBe(0);
    const out = cropRect(1000, 1000, PHOTO_ASPECT, { ...crop, zoom: 1 });
    expect(out.x + out.w).toBeLessThanOrEqual(1000);
    expect(out.y + out.h).toBeLessThanOrEqual(1000);
  });

  it('places the image so the crop fills the frame', () => {
    const p = imagePlacement(1600, 900, { x: 450, y: 0, w: 700, h: 900 }, 350);
    expect(p).toEqual({ x: -225, y: -0, w: 800, h: 450 });
  });
});

describe('signature background removal', () => {
  it('makes paper transparent and keeps ink opaque and dark', () => {
    const px = pixels(3, 1, [255, 255, 255, 255]);
    setPixel(px, 1, 0, [20, 30, 120, 255]); // blue ink
    setPixel(px, 2, 0, [235, 235, 230, 255]); // off-white paper
    removeBackground(px);
    expect(alphaAt(px, 0, 0)).toBe(0);
    expect(alphaAt(px, 2, 0)).toBe(0);
    expect(alphaAt(px, 1, 0)).toBe(255);
    expect(px.data[4 + 2]).toBeLessThanOrEqual(120);
  });

  it('fades pixels between the thresholds', () => {
    const { paper, ink } = BACKGROUND_THRESHOLDS;
    const mid = Math.round((paper + ink) / 2);
    const px = pixels(1, 1, [mid, mid, mid, 255]);
    removeBackground(px);
    expect(alphaAt(px, 0, 0)).toBeGreaterThan(100);
    expect(alphaAt(px, 0, 0)).toBeLessThan(160);
    const edge = pixels(1, 1, [paper, paper, paper, 255]);
    expect(alphaAt(removeBackground(edge), 0, 0)).toBe(0);
    const dark = pixels(1, 1, [ink, ink, ink, 255]);
    expect(alphaAt(removeBackground(dark), 0, 0)).toBe(255);
  });
});

describe('trim bounds', () => {
  it('finds the ink and adds padding within the image', () => {
    const px = pixels(10, 8, [0, 0, 0, 0]);
    setPixel(px, 3, 2, [0, 0, 0, 255]);
    setPixel(px, 6, 5, [0, 0, 0, 200]);
    setPixel(px, 9, 7, [0, 0, 0, 5]); // too faint to count
    expect(inkBounds(px)).toEqual({ x: 3, y: 2, w: 4, h: 4 });
    expect(inkBounds(px, 2)).toEqual({ x: 1, y: 0, w: 8, h: 8 });
    expect(inkBounds(px, 20)).toEqual({ x: 0, y: 0, w: 10, h: 8 });
  });

  it('returns null for a blank image', () => {
    expect(inkBounds(pixels(4, 4, [255, 255, 255, 0]))).toBeNull();
  });

  it('scales large scans down only', () => {
    expect(fitScale(2400, 600, 1200)).toBe(0.5);
    expect(fitScale(300, 100, 1200)).toBe(1);
  });
});

describe('signature strokes', () => {
  it('passes through midpoints and ends at the last point', () => {
    const path = smoothStroke([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
    ])!;
    expect(path.start).toEqual({ x: 0, y: 0 });
    expect(path.curves).toEqual([
      { cp: { x: 10, y: 0 }, to: { x: 10, y: 5 } },
      { cp: { x: 10, y: 10 }, to: { x: 10, y: 10 } },
    ]);
  });

  it('handles taps and short strokes', () => {
    expect(smoothStroke([])).toBeNull();
    expect(smoothStroke([{ x: 1, y: 1 }])!.curves).toEqual([]);
    expect(
      smoothStroke([
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ])!.curves,
    ).toHaveLength(1);
  });
});

describe('picked image files', () => {
  it('accepts JPEG, PNG and WebP under the size limit', () => {
    expect(imageFileProblem({ type: 'image/jpeg', size: 1000 })).toBeNull();
    expect(imageFileProblem({ type: 'image/webp', size: 1000 })).toBeNull();
    expect(imageFileProblem({ type: 'image/gif', size: 1000 })).toBe('wrongType');
    expect(imageFileProblem({ type: 'image/png', size: 26 * 1024 * 1024 })).toBe('tooLarge');
  });
});
