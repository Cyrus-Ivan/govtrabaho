import { canvasToBlob } from '@/lib/images';
import { getAsset } from '@/lib/profiles';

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

/**
 * The images a model uses, read from storage. Not with fetch() from the preview's object URLs: the
 * Content-Security-Policy (public/_headers) blocks that for blob: URLs.
 */
export async function loadImages(
  profileId: string,
  assetIds: Iterable<string>,
): Promise<Record<string, ExportImage>> {
  const out: Record<string, ExportImage> = {};
  for (const id of new Set(assetIds)) {
    const blob = await getAsset(profileId, id);
    if (blob) out[id] = await toExportImage(blob);
  }
  return out;
}
