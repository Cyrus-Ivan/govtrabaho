import {
  LineCapStyle,
  PDFDocument,
  clip,
  concatTransformationMatrix,
  endPath,
  popGraphicsState,
  pushGraphicsState,
  rectangle,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import type { Layout, LayoutFont, LayoutPage } from '@/forms/layouts/types';
import type { RenderModel, RenderPage } from '@/forms/render/model';
import { placePage, type Placement } from '@/forms/render/placement';
import { needsExtendedFont } from '@/lib/printable';
import type { PaperSettings } from '@/model/paper';
import { placeParagraphs, placeText, type Measure, type PlacedLine, type Run } from './textLayout';

/** Arimo (metric-compatible with Arial) in the four styles the forms use. */
export interface FontFiles {
  regular: Uint8Array;
  bold: Uint8Array;
  italic: Uint8Array;
  boldItalic: Uint8Array;
}

export interface PdfImage {
  bytes: Uint8Array;
  type: 'png' | 'jpeg';
}

export interface PdfInput {
  layout: Layout;
  model: RenderModel;
  paper: PaperSettings;
  fonts: FontFiles;
  /** The same styles with the letters and signs `fonts` lacks (₱, ő…), when an answer needs them. */
  extendedFonts?: FontFiles;
  /** Photo and e-signature, keyed by asset id. */
  images?: Record<string, PdfImage>;
  title?: string;
}

const BLACK = rgb(0, 0, 0);

type FontOf = (f: LayoutFont, extended: boolean) => PDFFont;

const styleOf = (f: LayoutFont): keyof FontFiles => {
  const bold = !!f.bold || f.family === 'Arial Black';
  return bold ? (f.italic ? 'boldItalic' : 'bold') : f.italic ? 'italic' : 'regular';
};

/** Text split where it has to change between the two font files of a style. */
function byFontFile(text: string): Array<{ text: string; extended: boolean }> {
  if (!needsExtendedFont(text)) return [{ text, extended: false }];
  const parts: Array<{ text: string; extended: boolean }> = [];
  for (const ch of text) {
    const extended = needsExtendedFont(ch);
    const last = parts[parts.length - 1];
    if (last?.extended === extended) last.text += ch;
    else parts.push({ text: ch, extended });
  }
  return parts;
}

async function embedFonts(
  doc: PDFDocument,
  files: FontFiles,
  extendedFiles: FontFiles | undefined,
): Promise<{ fontOf: FontOf; measure: Measure }> {
  const embed = async (f: FontFiles) => ({
    regular: await doc.embedFont(f.regular, { subset: true }),
    bold: await doc.embedFont(f.bold, { subset: true }),
    italic: await doc.embedFont(f.italic, { subset: true }),
    boldItalic: await doc.embedFont(f.boldItalic, { subset: true }),
  });
  const base = await embed(files);
  const extended = extendedFiles ? await embed(extendedFiles) : base;
  const fontOf: FontOf = (f, ext) => (ext ? extended : base)[styleOf(f)];

  // Shaping text is slow, so each character is measured once. Widths add up exactly: the fonts are
  // drawn without kerning or ligatures.
  const widths = new Map<string, number>();
  const measure: Measure = (text, f) => {
    const style = styleOf(f);
    let width = 0;
    for (const ch of text) {
      const key = style + ch;
      let w = widths.get(key);
      if (w === undefined) {
        w = fontOf(f, needsExtendedFont(ch)).widthOfTextAtSize(ch, 1);
        widths.set(key, w);
      }
      width += w;
    }
    return width * f.size;
  };
  return { fontOf, measure };
}

function color(hex: string | undefined) {
  if (!hex) return BLACK;
  const n = parseInt(hex.replace('#', ''), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** Maps layout points (y down, from the form's top-left) onto the PDF page (y up, in points). */
class PageCanvas {
  constructor(
    readonly page: PDFPage,
    readonly at: Placement,
  ) {}
  x(v: number) {
    return this.at.x + v * this.at.scale;
  }
  y(v: number) {
    return this.at.paperHeight - (this.at.y + v * this.at.scale);
  }
  len(v: number) {
    return v * this.at.scale;
  }
  /** Run `draw` clipped to a layout rectangle. */
  clipped(box: { x: number; y: number; w: number; h: number }, draw: () => void) {
    this.page.pushOperators(
      pushGraphicsState(),
      rectangle(this.x(box.x), this.y(box.y + box.h), this.len(box.w), this.len(box.h)),
      clip(),
      endPath(),
    );
    draw();
    this.page.pushOperators(popGraphicsState());
  }
}

/**
 * Draws the form pages as vectors from the compiled layout (plan §5.4): fills, borders, labels and
 * tick boxes, then the answers, photo and e-signature. The result matches the preview and prints
 * at the chosen paper size.
 */
export async function writePdf(input: PdfInput): Promise<Uint8Array> {
  const { layout, model, paper } = input;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const { fontOf, measure } = await embedFonts(doc, input.fonts, input.extendedFonts);

  const images: Record<string, PDFImage> = {};
  for (const [id, img] of Object.entries(input.images ?? {})) {
    images[id] = img.type === 'png' ? await doc.embedPng(img.bytes) : await doc.embedJpg(img.bytes);
  }

  layout.pages.forEach((page, i) => {
    const at = placePage(page, paper);
    const canvas = new PageCanvas(doc.addPage([at.paperWidth, at.paperHeight]), at);
    drawStatic(canvas, page, layout.fonts, fontOf, measure);
    const render = model.pages[i];
    if (render) drawValues(canvas, page, render, layout.fonts, fontOf, measure, images);
  });

  if (input.title) doc.setTitle(input.title);
  doc.setCreator('GovTrabaho');
  doc.setProducer('GovTrabaho (pdf-lib)');
  // Not in small steps with pauses between them: this runs in a worker.
  return doc.save({ objectsPerTick: Infinity });
}

function drawLines(
  c: PageCanvas,
  lines: PlacedLine[],
  squeeze: number,
  fontOf: FontOf,
  measure: Measure,
) {
  for (const line of lines) {
    const x0 = c.x(line.x);
    if (squeeze !== 1)
      c.page.pushOperators(
        pushGraphicsState(),
        concatTransformationMatrix(squeeze, 0, 0, 1, x0 * (1 - squeeze), 0),
      );
    let x = line.x;
    for (const seg of line.segments) {
      if (seg.text.trim()) {
        let at = x;
        for (const part of byFontFile(seg.text)) {
          c.page.drawText(part.text, {
            x: c.x(at),
            y: c.y(line.baseline),
            size: c.len(seg.font.size),
            font: fontOf(seg.font, part.extended),
            color: color(seg.font.color),
          });
          at += measure(part.text, seg.font);
        }
      }
      if (seg.font.underline) {
        const w = measure(seg.text.trimEnd(), seg.font);
        c.page.drawLine({
          start: { x: c.x(x), y: c.y(line.baseline + seg.font.size * 0.12) },
          end: { x: c.x(x + w), y: c.y(line.baseline + seg.font.size * 0.12) },
          thickness: c.len(seg.font.size * 0.06),
          color: color(seg.font.color),
        });
      }
      x += measure(seg.text, seg.font);
    }
    if (squeeze !== 1) c.page.pushOperators(popGraphicsState());
  }
}

function drawStatic(
  c: PageCanvas,
  page: LayoutPage,
  fonts: LayoutFont[],
  fontOf: FontOf,
  measure: Measure,
) {
  for (const cell of page.cells) {
    if (cell.fill)
      c.page.drawRectangle({
        x: c.x(cell.x),
        y: c.y(cell.y + cell.h),
        width: c.len(cell.w),
        height: c.len(cell.h),
        color: color(cell.fill),
      });
  }
  const line = (x1: number, y1: number, x2: number, y2: number, width: number, hex?: string) =>
    c.page.drawLine({
      start: { x: c.x(x1), y: c.y(y1) },
      end: { x: c.x(x2), y: c.y(y2) },
      thickness: c.len(width),
      color: color(hex),
    });
  for (const cell of page.cells) {
    const b = cell.border;
    if (!b) continue;
    const { x, y, w, h } = cell;
    if (b.top) line(x, y, x + w, y, b.top.width, b.top.color);
    if (b.bottom) line(x, y + h, x + w, y + h, b.bottom.width, b.bottom.color);
    if (b.left) line(x, y, x, y + h, b.left.width, b.left.color);
    if (b.right) line(x + w, y, x + w, y + h, b.right.width, b.right.color);
  }
  for (const sh of page.shapes) {
    if (!sh.stroke) continue;
    if (sh.kind === 'line')
      line(sh.x, sh.y, sh.x + sh.w, sh.y + sh.h, sh.stroke.width, sh.stroke.color);
    else
      c.page.drawRectangle({
        x: c.x(sh.x),
        y: c.y(sh.y + sh.h),
        width: c.len(sh.w),
        height: c.len(sh.h),
        borderColor: color(sh.stroke.color),
        borderWidth: c.len(sh.stroke.width),
      });
  }
  for (const b of page.checkboxes) {
    const size = Math.min(b.h - 4, 9);
    c.page.drawRectangle({
      x: c.x(b.x + 2),
      y: c.y(b.y + (b.h - size) / 2 + size),
      width: c.len(size),
      height: c.len(size),
      color: rgb(1, 1, 1),
      borderColor: BLACK,
      borderWidth: c.len(0.75),
    });
  }

  for (const cell of page.cells) {
    if (!cell.text && !cell.runs) continue;
    const font = fonts[cell.font]!;
    const runs: Run[] = cell.runs
      ? cell.runs.map((r) => ({ text: r.text, font: fonts[r.font]! }))
      : [{ text: cell.text!, font }];
    const placed = placeText(
      {
        box: cell,
        runs,
        font,
        h: cell.align?.h ?? 'left',
        v: cell.align?.v ?? 'bottom',
        wrap: !!cell.align?.wrap,
        indent: cell.align?.indent,
      },
      measure,
    );
    const draw = () => drawLines(c, placed.lines, placed.squeeze, fontOf, measure);
    if (placed.clip) c.clipped(cell, draw);
    else draw();
  }

  for (const sh of page.shapes) {
    if (!sh.paragraphs) continue;
    const lines = placeParagraphs(
      {
        ...sh,
        paragraphs: sh.paragraphs.map((p) => ({
          align: p.align,
          size: p.size,
          runs: p.runs.map((r) => ({ text: r.text, font: fonts[r.font]! })),
        })),
      },
      measure,
    );
    c.clipped(sh, () => drawLines(c, lines, 1, fontOf, measure));
  }

  for (const b of page.checkboxes) {
    const offset = Math.min(b.h - 4, 9) + 4;
    const font: LayoutFont = { family: 'Arial', size: b.size };
    const placed = placeText(
      {
        box: { x: b.x + offset, y: b.y, w: b.w, h: b.h },
        runs: [{ text: b.label, font }],
        font,
        h: 'left',
        v: 'center',
        wrap: false,
      },
      measure,
    );
    drawLines(c, placed.lines, 1, fontOf, measure);
  }
}

function drawValues(
  c: PageCanvas,
  page: LayoutPage,
  render: RenderPage,
  fonts: LayoutFont[],
  fontOf: FontOf,
  measure: Measure,
  images: Record<string, PDFImage>,
) {
  const checked = new Set(render.checked);
  for (const b of page.checkboxes) {
    if (!checked.has(b.id)) continue;
    const size = Math.min(b.h - 4, 9);
    const x = b.x + 2;
    const y = b.y + (b.h - size) / 2;
    c.page.drawSvgPath(
      `M${x + size * 0.18} ${y + size * 0.52} L${x + size * 0.42} ${y + size * 0.78} L${x + size * 0.85} ${y + size * 0.2}`,
      {
        x: c.x(0),
        y: c.y(0),
        scale: c.at.scale,
        borderColor: BLACK,
        borderWidth: 1.4,
        borderLineCap: LineCapStyle.Round,
      },
    );
  }

  for (const v of render.values) {
    const font = v.size ? { ...fonts[v.font]!, size: v.size } : fonts[v.font]!;
    const placed = placeText(
      {
        box: v,
        runs: [{ text: v.lines?.join('\n') ?? v.text, font }],
        font,
        h: v.h_align,
        v: v.v_align,
        wrap: v.wrap && !v.lines,
        indent: v.indent,
      },
      measure,
    );
    const draw = () => drawLines(c, placed.lines, placed.squeeze, fontOf, measure);
    if (placed.clip) c.clipped(v, draw);
    else draw();
  }

  for (const img of render.images) {
    const image = images[img.assetId];
    if (!image) continue;
    const s =
      img.fit === 'cover'
        ? Math.max(img.w / image.width, img.h / image.height)
        : Math.min(img.w / image.width, img.h / image.height);
    const w = image.width * s;
    const h = image.height * s;
    const x = img.x + (img.w - w) / 2;
    const y = img.y + (img.h - h) / 2;
    c.clipped(img, () =>
      c.page.drawImage(image, {
        x: c.x(x),
        y: c.y(y + h),
        width: c.len(w),
        height: c.len(h),
      }),
    );
  }
}
