import regularUrl from '@fontsource/arimo/files/arimo-latin-400-normal.woff?url';
import boldUrl from '@fontsource/arimo/files/arimo-latin-700-normal.woff?url';
import italicUrl from '@fontsource/arimo/files/arimo-latin-400-italic.woff?url';
import boldItalicUrl from '@fontsource/arimo/files/arimo-latin-700-italic.woff?url';
import extRegularUrl from '@fontsource/arimo/files/arimo-latin-ext-400-normal.woff?url';
import extBoldUrl from '@fontsource/arimo/files/arimo-latin-ext-700-normal.woff?url';
import extItalicUrl from '@fontsource/arimo/files/arimo-latin-ext-400-italic.woff?url';
import extBoldItalicUrl from '@fontsource/arimo/files/arimo-latin-ext-700-italic.woff?url';
import type { Layout } from '@/forms/layouts/types';
import type { RenderModel } from '@/forms/render/model';
import { needsExtendedFont } from '@/lib/printable';
import type { Profile } from '@/model/profile';
import { deliverFile } from '@/session/deliver';
import { exportFileName, type ExportDoc } from '../fileName';
import { loadImages } from '../images';
import { unpackWoff } from './woff';
import type { FontFiles, PdfImage, PdfInput } from './writePdf';

/**
 * Browser side of the PDF export: loads the fonts and images, has a worker write the PDF, and
 * downloads it. Loaded only with the preview, so none of it is in the editor bundle.
 */

const LATIN = [regularUrl, boldUrl, italicUrl, boldItalicUrl];
/** ₱ and the letters of other Latin alphabets; only fetched for answers that have them. */
const EXTENDED = [extRegularUrl, extBoldUrl, extItalicUrl, extBoldItalicUrl];

const fontCache = new Map<string[], Promise<FontFiles>>();

async function bytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url}`);
  return new Uint8Array(await res.arrayBuffer());
}

function loadFonts(urls: string[]): Promise<FontFiles> {
  const cached = fontCache.get(urls);
  if (cached) return cached;
  const loading = Promise.all(urls.map((url) => bytes(url).then(unpackWoff))).then(
    ([regular, bold, italic, boldItalic]) => ({
      regular: regular!,
      bold: bold!,
      italic: italic!,
      boldItalic: boldItalic!,
    }),
  );
  fontCache.set(urls, loading);
  loading.catch(() => fontCache.delete(urls));
  return loading;
}

interface PdfPart {
  layout: Layout;
  model: RenderModel;
  title: string;
}

async function toInput(
  profile: Profile,
  { layout, model, title }: PdfPart,
  assetUrls: Record<string, string>,
): Promise<PdfInput> {
  const used = new Set(model.pages.flatMap((p) => p.images.map((i) => i.assetId)));
  const extended = model.pages.some((p) => p.values.some((v) => needsExtendedFont(v.text)));
  const [fonts, extendedFonts, images] = await Promise.all([
    loadFonts(LATIN),
    extended ? loadFonts(EXTENDED) : undefined,
    loadImages(used, assetUrls) as Promise<Record<string, PdfImage>>,
  ]);
  return { layout, model, paper: profile.meta.paper, fonts, extendedFonts, images, title };
}

/** A worker that has loaded its code, or null where workers cannot run. */
let worker: Promise<Worker | null> | null = null;

function startWorker(): Promise<Worker | null> {
  worker ??= new Promise((resolve) => {
    try {
      const w = new Worker(new URL('./pdf.worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = () => resolve(w);
      w.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return worker;
}

/** Get everything an export needs, so the first one starts at once. Failures wait for the export. */
export function preparePdf() {
  // Not on a connection the user asked to keep light.
  const { connection } = navigator as { connection?: { saveData?: boolean } };
  if (connection?.saveData) return;
  void startWorker();
  loadFonts(LATIN).catch(() => undefined);
}

async function build(parts: PdfInput[]): Promise<Uint8Array> {
  const w = await startWorker();
  if (!w) return (await import('./buildPdf')).buildPdf(parts);
  return new Promise((resolve, reject) => {
    const fail = (reason: string) => {
      // Not used again: a worker that ran out of memory may not answer the next time either.
      w.terminate();
      worker = null;
      reject(new Error(reason));
    };
    w.onmessage = ({ data }: MessageEvent<{ pdf?: Uint8Array; error?: string }>) =>
      data.pdf ? resolve(data.pdf) : fail(data.error ?? 'The PDF could not be written');
    w.onerror = (event) => fail(event.message);
    w.postMessage(parts);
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
  const pdf = await build(await Promise.all(parts.map((p) => toInput(profile, p, assetUrls))));
  const name = exportFileName(profile, doc);
  await deliverFile(new File([pdf as BlobPart], name, { type: 'application/pdf' }));
}
