import type { Layout, LayoutPage } from '@/forms/layouts/types';
import { VERSION_INFO } from '@/forms/versions';
import { applicantName, wesSheetEntries, WES_NA, WES_TEXT } from '@/forms/wes';
import { formatDate } from '@/lib/dates';
import { toPrintable } from '@/lib/printable';
import { textWidth, wrapText } from '@/lib/textWidth';
import { paperDimensionsMm } from '@/model/paper';
import type { Profile } from '@/model/profile';
import type { RenderModel, RenderPage, RenderValue } from './model';
import { MARGINS_PT } from './placement';

const MM_TO_PT = 72 / 25.4;

/** Extra space inside the paper margins, so the sheet reads as a letter-style document. */
const INSET = 24;
const SIZE = 11;
const LINE = SIZE * 1.3;
/** Left edges of the entry lines and of the bullets under them. */
const LABEL_X = 14;
const BULLET_X = 30;
const TEXT_X = 42;
const SIGNATURE_H = 112;
const FOOTER_H = 16;

/** Font indexes in the layout below. */
const F = { regular: 0, bold: 1, italic: 2, title: 3, small: 4 } as const;
const FONTS: Layout['fonts'] = [
  { family: 'Arial', size: SIZE },
  { family: 'Arial', size: SIZE, bold: true },
  { family: 'Arial', size: SIZE, italic: true },
  { family: 'Arial', size: 14, bold: true },
  { family: 'Arial', size: 9 },
];

/**
 * The Work Experience Sheet as pages the preview, print and PDF writer already know how to draw.
 * The official sheet is a flowing Word document rather than a grid, so pages are sized to the user's
 * paper and filled line by line. Each line is wrapped here and placed on its own, which keeps page
 * breaks identical in every output.
 */
export function buildWes(profile: Profile): { layout: Layout; model: RenderModel } {
  const lost = new Set<string>();
  /** Text as the font can print it; what it cannot is noted under the first page. */
  const clean = (text: string) => {
    const result = toPrintable(text);
    result.lost.forEach((ch) => lost.add(ch));
    return result.text;
  };
  const { widthMm, heightMm } = paperDimensionsMm(profile.meta.paper.size);
  const margin = MARGINS_PT[profile.meta.paper.margins];
  const width = widthMm * MM_TO_PT - 2 * margin;
  const height = heightMm * MM_TO_PT - 2 * margin;
  const left = INSET;
  const right = width - INSET;
  const bottom = height - INSET - FOOTER_H;

  const pages: Array<{ page: LayoutPage; render: RenderPage }> = [];
  let y = 0;
  let current!: (typeof pages)[number];
  let lineNo = 0;

  const addPage = () => {
    const sheet = `WES${pages.length + 1}`;
    current = {
      page: {
        sheet,
        width,
        height,
        printScale: 1,
        columns: [],
        rows: [],
        cells: [],
        checkboxes: [],
        dropdowns: [],
        shapes: [],
      },
      render: { sheet, values: [], checked: [], images: [] },
    };
    pages.push(current);
    y = INSET;
  };
  addPage();

  const ensure = (h: number) => {
    if (y + h > bottom) addPage();
  };

  /** Place one line of text, unwrapped. */
  const place = (
    text: string,
    x: number,
    font: number,
    ref: string,
    w = right - left - x,
    h_align: RenderValue['h_align'] = 'left',
  ) => {
    const size = FONTS[font]!.size;
    current.render.values.push({
      x: left + x,
      y,
      w,
      h: size * 1.3,
      text,
      font,
      h_align,
      v_align: 'center',
      wrap: false,
      ref: `${ref}#${lineNo++}`,
    });
  };

  /** Wrapped text at `x`, moving to a new page as needed. */
  const paragraph = (text: string, x: number, font: number, ref: string, after = 0) => {
    const bold = font === F.bold;
    const size = FONTS[font]!.size;
    for (const line of wrapText(clean(text), size, right - left - x - 4, { bold })) {
      ensure(LINE);
      if (line) place(line, x, font, ref);
      y += LINE;
    }
    y += after;
  };

  /** "Label: value" with the value starting on the label's line and wrapping under it. */
  const labelled = (label: string, value: string, x: number, ref: string, after = 2) => {
    ensure(LINE);
    const labelWidth = textWidth(label, SIZE, true) + 6;
    const lines = wrapText(clean(value), SIZE, right - left - x - 4, {
      firstLineWidth: right - left - x - 4 - labelWidth,
    });
    place(label, x, F.bold, `${ref}.label`);
    lines.forEach((line, i) => {
      if (i > 0) ensure(LINE);
      if (line) place(line, i === 0 ? x + labelWidth : x, F.regular, ref);
      y += LINE;
    });
    y += after;
  };

  const dot = (x: number, ref: string) => place('•', x, F.regular, ref, 10);

  const bulletList = (items: string[], ref: string) => {
    for (const [i, item] of (items.length ? items : [WES_NA]).entries()) {
      ensure(LINE);
      dot(BULLET_X, `${ref}.${i}.dot`);
      paragraph(item, TEXT_X, F.regular, `${ref}.${i}`, 2);
    }
  };

  // Heading, on the first page only.
  place(WES_TEXT.attachment, 0, F.italic, 'attachment');
  y += LINE + 10;
  place(WES_TEXT.title, 0, F.title, 'title', right - left, 'center');
  y += 14 * 1.3 + 12;
  place(WES_TEXT.instructionsLabel, 0, F.bold, 'instructions');
  y += LINE;
  for (const text of WES_TEXT.instructions) paragraph(text, LABEL_X, F.regular, 'instructions', 2);
  y += 8;
  if (profile.wes.targetPosition.trim())
    labelled(WES_TEXT.target, profile.wes.targetPosition.trim(), 0, 'target', 8);

  wesSheetEntries(profile).forEach((e, i) => {
    const at = `e${i}`;
    // Keep the start of a job together: its first lines never sit alone at the foot of a page.
    ensure(LINE * 7);
    const line = (label: string, value: string, key: string) => {
      ensure(LINE);
      dot(0, `${at}.${key}.dot`);
      labelled(label, value, LABEL_X, `${at}.${key}`);
    };
    line(WES_TEXT.duration, e.duration, 'duration');
    line(WES_TEXT.position, e.position, 'position');
    line(WES_TEXT.officeUnit, e.officeUnit, 'office');
    line(WES_TEXT.supervisor, e.supervisor, 'supervisor');
    line(WES_TEXT.agency, e.agency, 'agency');
    ensure(LINE * 2);
    dot(0, `${at}.accomplishments.dot`);
    paragraph(WES_TEXT.accomplishments, LABEL_X, F.bold, `${at}.accomplishments.label`, 2);
    bulletList(e.accomplishments, `${at}.accomplishments`);
    ensure(LINE * 2);
    dot(0, `${at}.duties.dot`);
    paragraph(WES_TEXT.duties, LABEL_X, F.bold, `${at}.duties.label`, 2);
    bulletList(e.duties, `${at}.duties`);
    y += 12;
  });

  // Signature block, kept together after the last entry.
  ensure(SIGNATURE_H);
  const blockW = Math.min(280, right - left);
  const blockX = right - left - blockW;
  y += 8;
  // The 2017 form predates e-signatures (see ACCEPTS_E_SIGNATURE): that sheet is signed by hand.
  const signature =
    profile.meta.wesVersion === 'wes-2017' ? null : profile.declaration.signatureAssetId;
  if (signature)
    current.render.images.push({
      x: left + blockX + blockW / 2 - 70,
      y,
      w: 140,
      h: 40,
      assetId: signature,
      fit: 'contain',
      ref: 'signature',
    });
  y += 40;
  place(clean(applicantName(profile)), blockX, F.bold, 'name', blockW, 'center');
  y += LINE;
  current.page.shapes.push({
    kind: 'line',
    x: left + blockX,
    y,
    w: blockW,
    h: 0,
    stroke: { width: 0.75 },
  });
  y += 2;
  place(WES_TEXT.signature, blockX, F.small, 'signature-label', blockW, 'center');
  y += 16;
  const date = formatDate(
    profile.declaration.dateAccomplished,
    VERSION_INFO[profile.meta.wesVersion].dateFormat,
  );
  place(`${WES_TEXT.date} ${date}`.trim(), blockX, F.regular, 'date', blockW);

  // Page numbers, once the total is known.
  pages.forEach(({ render }, i) => {
    render.values.push({
      x: left,
      y: height - INSET - 12,
      w: right - left,
      h: 12,
      text: `Page ${i + 1} of ${pages.length}`,
      font: F.small,
      h_align: 'center',
      v_align: 'center',
      wrap: false,
      ref: 'page-number',
    });
  });

  return {
    layout: {
      format: 1,
      version: profile.meta.wesVersion,
      source: '',
      fonts: FONTS,
      pages: pages.map((p) => p.page),
    },
    model: {
      pages: pages.map((p) => p.render),
      notes: lost.size
        ? [{ code: 'unprintable', params: { characters: [...lost].join(' ') }, sheet: 'WES1' }]
        : [],
      attachments: [],
    },
  };
}
