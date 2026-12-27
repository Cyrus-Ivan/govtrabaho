import { canvasToBlob } from '@/lib/images';

export interface ExportImage {
  bytes: Uint8Array;
  type: 'png' | 'jpeg';
  width: number;
  height: number;
}

/** PNG and JPEG go in as they are; other formats (WebP, …) are converted to PNG first. */
export async function toExportImage(blob: Blob): Promise<ExportImage> {
  const bitmap = await createImageBitmap(blob);
  const { width, height } = bitmap;
  try {
    if (blob.type === 'image/png' || blob.type === 'image/jpeg')
      return {
        bytes: new Uint8Array(await blob.arrayBuffer()),
        type: blob.type === 'image/png' ? 'png' : 'jpeg',
        width,
        height,
      };
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    const png = await canvasToBlob(canvas, 'image/png');
    return { bytes: new Uint8Array(await png.arrayBuffer()), type: 'png', width, height };
  } finally {
    bitmap.close();
  }
}

/** The images a model uses, read from the preview's object URLs. */
export async function loadImages(
  assetIds: Iterable<string>,
  assetUrls: Record<string, string>,
): Promise<Record<string, ExportImage>> {
  const out: Record<string, ExportImage> = {};
  for (const id of new Set(assetIds)) {
    const url = assetUrls[id];
    if (url) out[id] = await toExportImage(await (await fetch(url)).blob());
  }
  return out;
}
