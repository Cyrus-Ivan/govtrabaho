import regularUrl from '@fontsource/arimo/files/arimo-latin-400-normal.woff?url';
import boldUrl from '@fontsource/arimo/files/arimo-latin-700-normal.woff?url';
import italicUrl from '@fontsource/arimo/files/arimo-latin-400-italic.woff?url';
import boldItalicUrl from '@fontsource/arimo/files/arimo-latin-700-italic.woff?url';
import type { Layout } from '@/forms/layouts/types';
import type { RenderModel } from '@/forms/render/model';
import { VERSION_INFO } from '@/forms/versions';
import { canvasToBlob } from '@/lib/images';
import type { Profile } from '@/model/profile';
import { downloadFile, fileBaseName, suggestFileName } from '@/session/fileSystem';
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

/** PNG and JPEG go in as they are; other formats (WebP, …) are converted to PNG first. */
async function toPdfImage(blob: Blob): Promise<PdfImage> {
  if (blob.type === 'image/png')
    return { type: 'png', bytes: new Uint8Array(await blob.arrayBuffer()) };
  if (blob.type === 'image/jpeg')
    return { type: 'jpeg', bytes: new Uint8Array(await blob.arrayBuffer()) };
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
  bitmap.close();
  const png = await canvasToBlob(canvas, 'image/png');
  return { type: 'png', bytes: new Uint8Array(await png.arrayBuffer()) };
}

/**
 * The document's name when it has one ("PDS for DOH.pdf"); otherwise the applicant's name with the
 * form version, "PDS-2026_DELA-CRUZ_Juan.pdf" (plan FR-5.2).
 */
export function pdfFileName(profile: Profile): string {
  if (profile.meta.label.trim()) return `${fileBaseName(profile)}.pdf`;
  const base = suggestFileName(profile.personal.name.surname, profile.personal.name.firstName);
  const year = VERSION_INFO[profile.meta.pdsVersion].shortLabel;
  return base.replace(/^PDS/, `PDS-${year}`).replace(/\.[^.]+$/, '.pdf');
}

export async function exportPdf(options: {
  profile: Profile;
  layout: Layout;
  model: RenderModel;
  /** Object URLs of the profile's images, keyed by asset id (from the preview). */
  assetUrls: Record<string, string>;
}): Promise<void> {
  const { profile, layout, model, assetUrls } = options;
  const used = new Set(model.pages.flatMap((p) => p.images.map((i) => i.assetId)));
  const images: Record<string, PdfImage> = {};
  for (const id of used) {
    const url = assetUrls[id];
    if (!url) continue;
    images[id] = await toPdfImage(await (await fetch(url)).blob());
  }
  const pdf = await writePdf({
    layout,
    model,
    paper: profile.meta.paper,
    fonts: await loadFonts(),
    images,
    title: VERSION_INFO[profile.meta.pdsVersion].title,
  });
  const name = pdfFileName(profile);
  downloadFile(new File([pdf as BlobPart], name, { type: 'application/pdf' }));
}
