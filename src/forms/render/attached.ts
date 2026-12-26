import type { Layout, LayoutPage } from '@/forms/layouts/types';
import { VERSION_INFO } from '@/forms/versions';
import { applicantName } from '@/forms/wes';
import { formatDate } from '@/lib/dates';
import { toPrintable } from '@/lib/printable';
import { wrapText } from '@/lib/textWidth';
import { paperDimensionsMm } from '@/model/paper';
import type { Profile } from '@/model/profile';
import type { RenderPage, RenderValue } from './context';
import type { Attachment } from './fit';
import { MARGINS_PT } from './placement';
import { ACCEPTS_E_SIGNATURE } from './sections/signature';

const MM_TO_PT = 72 / 25.4;
const INSET = 24;
const SIZE = 10;
const LINE = SIZE * 1.3;
const SIGNATURE_H = 90;

export const ATTACHED_TITLE = 'ATTACHED SHEET TO THE PERSONAL DATA SHEET';

/** "3. V. Work experience (page C2)", above an answer. */
export const attachmentHeading = (a: Attachment) => `${a.n}. ${a.item} (page ${a.sheet})`;

/**
 * Pages after the form with the full text of answers that were cut on it, numbered as on the form,
 * with the applicant's name, signature and date like the other extra sheets.
 */
export function attachedPages(
  profile: Profile,
  attachments: Attachment[],
  /** Index the first of `fonts` will have in the layout. */
  firstFont: number,
): { fonts: Layout['fonts']; pages: LayoutPage[]; renders: RenderPage[] } {
  const fonts: Layout['fonts'] = [
    { family: 'Arial', size: SIZE },
    { family: 'Arial', size: SIZE, bold: true },
  ];
  const [regular, bold] = [firstFont, firstFont + 1];
  const { widthMm, heightMm } = paperDimensionsMm(profile.meta.paper.size);
  const margin = MARGINS_PT[profile.meta.paper.margins];
  const width = widthMm * MM_TO_PT - 2 * margin;
  const height = heightMm * MM_TO_PT - 2 * margin;
  const lineWidth = width - 2 * INSET;

  const pages: LayoutPage[] = [];
  const renders: RenderPage[] = [];
  let y = 0;
  let count = 0;

  const place = (
    text: string,
    font: number,
    x = INSET,
    w = lineWidth,
    h_align: RenderValue['h_align'] = 'left',
  ) =>
    renders[renders.length - 1]!.values.push({
      x,
      y,
      w,
      h: LINE,
      text,
      font,
      h_align,
      v_align: 'center',
      wrap: false,
      ref: `attached#${count++}`,
    });
  const addPage = () => {
    const sheet = `Attached${pages.length + 1}`;
    pages.push({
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
    });
    renders.push({ sheet, values: [], checked: [], images: [] });
    y = INSET;
    place(ATTACHED_TITLE, bold);
    y += LINE;
    place(toPrintable(applicantName(profile)).text, regular);
    y += LINE * 2;
  };
  const ensure = (h: number) => {
    if (y + h > height - INSET) addPage();
  };
  addPage();

  for (const a of attachments) {
    // A heading never sits alone at the foot of a page.
    ensure(LINE * 3);
    for (const line of wrapText(attachmentHeading(a), SIZE, lineWidth - 4, { bold: true })) {
      place(line, bold);
      y += LINE;
    }
    for (const line of wrapText(a.text, SIZE, lineWidth - 4)) {
      ensure(LINE);
      if (line) place(line, regular);
      y += LINE;
    }
    y += LINE;
  }

  ensure(SIGNATURE_H);
  const w = 220;
  const x = width - INSET - w;
  const { signatureAssetId, dateAccomplished } = profile.declaration;
  const version = profile.meta.pdsVersion;
  if (signatureAssetId && ACCEPTS_E_SIGNATURE[version])
    renders[renders.length - 1]!.images.push({
      x: x + 40,
      y,
      w: 140,
      h: 40,
      assetId: signatureAssetId,
      fit: 'contain',
      ref: 'signature',
    });
  y += 42;
  pages[pages.length - 1]!.shapes.push({ kind: 'line', x, y, w, h: 0, stroke: { width: 0.75 } });
  y += 2;
  place('Signature', regular, x, w, 'center');
  y += LINE;
  place(
    `Date: ${formatDate(dateAccomplished, VERSION_INFO[version].dateFormat)}`.trim(),
    regular,
    x,
    w,
    'center',
  );
  return { fonts, pages, renders };
}
