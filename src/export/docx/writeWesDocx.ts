import JSZip from 'jszip';
import { VERSION_INFO } from '@/forms/versions';
import { applicantName, WES_NA, wesSheetEntries, WES_TEXT } from '@/forms/wes';
import { formatDate } from '@/lib/dates';
import { paperDimensionsMm } from '@/model/paper';
import type { Profile } from '@/model/profile';
import { escapeXml } from '../xlsx/sheetXml';

export interface DocxImage {
  bytes: Uint8Array;
  type: 'png' | 'jpeg';
  width: number;
  height: number;
}

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WP = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const PIC = 'http://schemas.openxmlformats.org/drawingml/2006/picture';

/** Half-points; the sheet is set in 11 pt Arial like the PDF. */
const SIZE = 22;

/** Text as Word wants it: tabs and line breaks are elements, and are lost inside the text. */
const textXml = (text: string) =>
  text
    .split(/(\t|\r?\n)/)
    .map((part) =>
      part === '\t'
        ? '<w:tab/>'
        : /^\r?\n$/.test(part)
          ? '<w:br/>'
          : part && `<w:t xml:space="preserve">${escapeXml(part)}</w:t>`,
    )
    .join('');

const run = (text: string, o: { bold?: boolean; italic?: boolean; size?: number } = {}) =>
  `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${o.bold ? '<w:b/>' : ''}${
    o.italic ? '<w:i/>' : ''
  }<w:sz w:val="${o.size ?? SIZE}"/></w:rPr>${textXml(text)}</w:r>`;

interface ParagraphOptions {
  align?: 'center' | 'right';
  /** Left indent and the hanging part, in twentieths of a point. */
  indent?: number;
  hanging?: number;
  after?: number;
  keepNext?: boolean;
}

const paragraph = (content: string, o: ParagraphOptions = {}) =>
  `<w:p><w:pPr>${o.keepNext ? '<w:keepNext/>' : ''}<w:spacing w:after="${o.after ?? 40}"/>${
    o.indent !== undefined
      ? `<w:ind w:left="${o.indent}"${o.hanging ? ` w:hanging="${o.hanging}"` : ''}/>`
      : ''
  }${o.align ? `<w:jc w:val="${o.align}"/>` : ''}</w:pPr>${content}</w:p>`;

/** A bullet typed as text, so the sheet opens the same everywhere without a numbering part. */
const bullet = (content: string, indent: number, mark = '•', after = 40) =>
  paragraph(`${run(`${mark}\t`)}${content}`, { indent, hanging: 280, after });

const picture = (rId: string, cx: number, cy: number) =>
  `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/>` +
  `<wp:docPr id="1" name="Signature"/><a:graphic><a:graphicData uri="${PIC}"><pic:pic>` +
  `<pic:nvPicPr><pic:cNvPr id="1" name="Signature"/><pic:cNvPicPr/></pic:nvPicPr>` +
  `<pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
  `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
  `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;

/**
 * The Work Experience Sheet as a Word document with the official sheet's wording and order, so it
 * can be edited further. Written directly as OOXML; it only needs paragraphs and one picture.
 */
export async function writeWesDocx(profile: Profile, signature?: DocxImage): Promise<Uint8Array> {
  const body: string[] = [
    paragraph(run(WES_TEXT.attachment, { italic: true }), { after: 160 }),
    paragraph(run(WES_TEXT.title, { bold: true, size: 28 }), { align: 'center', after: 200 }),
    paragraph(run(WES_TEXT.instructionsLabel, { bold: true })),
    ...WES_TEXT.instructions.map((text) => paragraph(run(text), { indent: 280, after: 40 })),
  ];
  const target = profile.wes.targetPosition.trim();
  if (target)
    body.push(
      paragraph(`${run(`${WES_TEXT.target} `, { bold: true })}${run(target)}`, { after: 160 }),
    );
  else body.push(paragraph('', { after: 120 }));

  for (const e of wesSheetEntries(profile)) {
    const line = (label: string, value: string) =>
      bullet(`${run(`${label} `, { bold: true })}${run(value)}`, 280);
    body.push(
      line(WES_TEXT.duration, e.duration),
      line(WES_TEXT.position, e.position),
      line(WES_TEXT.officeUnit, e.officeUnit),
      line(WES_TEXT.supervisor, e.supervisor),
      line(WES_TEXT.agency, e.agency),
      bullet(run(WES_TEXT.accomplishments, { bold: true }), 280),
      ...(e.accomplishments.length ? e.accomplishments : [WES_NA]).map((text) =>
        bullet(run(text), 800, '•'),
      ),
      bullet(run(WES_TEXT.duties, { bold: true }), 280),
      ...(e.duties.length ? e.duties : [WES_NA]).map((text) => bullet(run(text), 800, '•')),
      paragraph('', { after: 120 }),
    );
  }

  const usable = signature && profile.meta.wesVersion !== 'wes-2017' ? signature : undefined;
  if (usable) {
    const w = 140 * 12700;
    const h = Math.min(40 * 12700, Math.round((w * usable.height) / usable.width));
    const cx = Math.round((h * usable.width) / usable.height);
    body.push(
      paragraph(picture('rIdSignature', cx, h), { align: 'right', after: 0, keepNext: true }),
    );
  } else {
    body.push(paragraph('', { after: 480, keepNext: true }));
  }
  const date = formatDate(
    profile.declaration.dateAccomplished,
    VERSION_INFO[profile.meta.wesVersion].dateFormat,
  );
  body.push(
    paragraph(run(applicantName(profile), { bold: true }), {
      align: 'right',
      after: 0,
      keepNext: true,
    }),
    paragraph(run(WES_TEXT.signature, { size: 18 }), {
      align: 'right',
      after: 160,
      keepNext: true,
    }),
    paragraph(run(`${WES_TEXT.date} ${date}`.trim()), { align: 'right' }),
  );

  const { widthMm, heightMm } = paperDimensionsMm(profile.meta.paper.size);
  const twips = (mm: number) => Math.round((mm / 25.4) * 1440);
  const document =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<w:document xmlns:w="${W}" xmlns:r="${R}" xmlns:wp="${WP}" xmlns:a="${A}" xmlns:pic="${PIC}"><w:body>` +
    body.join('') +
    `<w:sectPr><w:pgSz w:w="${twips(widthMm)}" w:h="${twips(heightMm)}"/>` +
    `<w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>` +
    `</w:body></w:document>`;

  const zip = new JSZip();
  const imageExt = usable?.type === 'png' ? 'png' : 'jpeg';
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      (usable ? `<Default Extension="${imageExt}" ContentType="image/${imageExt}"/>` : '') +
      `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
  );
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`,
  );
  zip.file('word/document.xml', document);
  if (usable) {
    zip.file(`word/media/signature.${imageExt}`, usable.bytes);
    zip.file(
      'word/_rels/document.xml.rels',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rIdSignature" Type="${R}/image" Target="media/signature.${imageExt}"/></Relationships>`,
    );
  }
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}
