import { getAssets } from '@/lib/profiles';
import { base64ToBytes, bytesToBase64 } from './crypto';
import { ASSET_TYPES, type AssetType, type FileAsset } from './format';

/** Assets (photo, e-signature): IndexedDB Blobs ⇄ data URLs in the `.govtrabaho` file. */

async function blobToDataUrl(blob: Blob, type: AssetType): Promise<string> {
  return `data:${type};base64,${bytesToBase64(new Uint8Array(await blob.arrayBuffer()))}`;
}

export async function assetsForFile(profileId: string): Promise<Record<string, FileAsset>> {
  const blobs = await getAssets(profileId);
  const out: Record<string, FileAsset> = {};
  for (const [id, blob] of Object.entries(blobs)) {
    const type = blob.type as AssetType;
    if (!ASSET_TYPES.includes(type)) continue;
    out[id] = { type, data: await blobToDataUrl(blob, type) };
  }
  return out;
}

/** Decoded without fetch(), which the Content-Security-Policy blocks for data: URLs. */
export function assetsToBlobs(assets: Record<string, FileAsset>): Record<string, Blob> {
  return Object.fromEntries(
    Object.entries(assets).map(([id, a]) => [
      id,
      new Blob([base64ToBytes(a.data.slice(a.data.indexOf(',') + 1))], { type: a.type }),
    ]),
  );
}
