import { PDFDocument } from 'pdf-lib';
import { writePdf, type PdfInput } from './writePdf';

/** One PDF from one form, or from several in a row (the PDS then the Work Experience Sheet). */
export async function buildPdf(parts: PdfInput[]): Promise<Uint8Array> {
  const files: Uint8Array[] = [];
  for (const part of parts) files.push(await writePdf(part));
  if (files.length === 1) return files[0]!;

  const merged = await PDFDocument.create();
  for (const file of files) {
    const source = await PDFDocument.load(file);
    const copied = await merged.copyPages(source, source.getPageIndices());
    copied.forEach((page) => merged.addPage(page));
  }
  merged.setTitle(parts.map((p) => p.title).join(' and '));
  merged.setCreator('GovTrabaho');
  merged.setProducer('GovTrabaho (pdf-lib)');
  return merged.save({ objectsPerTick: Infinity });
}
