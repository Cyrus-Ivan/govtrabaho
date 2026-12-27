import { buildPdf } from './buildPdf';
import type { PdfInput } from './writePdf';

/** Builds PDFs away from the page, which stays responsive while a slow phone works on one. */
self.onmessage = async (event: MessageEvent<PdfInput[]>) => {
  try {
    self.postMessage({ pdf: await buildPdf(event.data) });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
self.postMessage({ ready: true });
