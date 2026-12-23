import regularUrl from '@fontsource/arimo/files/arimo-latin-400-normal.woff?url';
import boldUrl from '@fontsource/arimo/files/arimo-latin-700-normal.woff?url';
import italicUrl from '@fontsource/arimo/files/arimo-latin-400-italic.woff?url';
import boldItalicUrl from '@fontsource/arimo/files/arimo-latin-700-italic.woff?url';
import type { Layout } from '@/forms/layouts/types';
import type { RenderModel } from '@/forms/render/model';
import { PDFDocument } from 'pdf-lib';
import type { Profile } from '@/model/profile';
import { downloadFile } from '@/session/fileSystem';
import { exportFileName, type ExportDoc } from '../fileName';
import { loadImages } from '../images';
import { writePdf, type FontFiles, type PdfImage } from './writePdf';

/**
 * Browser side of the PDF export: loads the fonts and images, writes the PDF and downloads it.
 * Loaded only when the user exports, so pdf-lib stays out of the editor bundle.
 */

let fontCache: Promise<FontFiles> | null = null;

async function bytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url}`);
  return new Uint8Array(await res.arrayBuffer());
}

function loadFonts(): Promise<FontFiles> {
  fontCache ??= Promise.all([regularUrl, boldUrl, italicUrl, boldItalicUrl].map(bytes)).then(
    ([regular, bold, italic, boldItalic]) => ({
      regular: regular!,
      bold: bold!,
      italic: italic!,
      boldItalic: boldItalic!,
    }),
  );
  fontCache.catch(() => (fontCache = null));
  return fontCache;
}

interface PdfPart {
  layout: Layout;
  model: RenderModel;
  title: string;
}

async function partToPdf(
  profile: Profile,
  part: PdfPart,
  assetUrls: Record<string, string>,
): Promise<Uint8Array> {
  const { layout, model, title } = part;
  const used = new Set(model.pages.flatMap((p) => p.images.map((i) => i.assetId)));
  const images: Record<string, PdfImage> = await loadImages(used, assetUrls);
  return writePdf({
    layout,
    model,
    paper: profile.meta.paper,
    fonts: await loadFonts(),
    images,
    title,
  });
}

export async function exportPdf(options: {
  profile: Profile;
  /** One part for a single form; the PDS then the WES for both in one file. */
  parts: PdfPart[];
  doc: ExportDoc;
  /** Object URLs of the profile's images, keyed by asset id (from the preview). */
  assetUrls: Record<string, string>;
}): Promise<void> {
  const { profile, parts, doc, assetUrls } = options;
  const files = await Promise.all(parts.map((part) => partToPdf(profile, part, assetUrls)));
  let pdf = files[0]!;
  if (files.length > 1) {
    const merged = await PDFDocument.create();
    for (const file of files) {
      const source = await PDFDocument.load(file);
      const copied = await merged.copyPages(source, source.getPageIndices());
      copied.forEach((page) => merged.addPage(page));
    }
    merged.setTitle(parts.map((p) => p.title).join(' and '));
    merged.setCreator('GovTrabaho');
    merged.setProducer('GovTrabaho (pdf-lib)');
    pdf = await merged.save();
  }
  const name = exportFileName(profile, doc);
  downloadFile(new File([pdf as BlobPart], name, { type: 'application/pdf' }));
}
