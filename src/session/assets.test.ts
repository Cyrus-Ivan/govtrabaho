import { GovTrabahoDB, setDb } from '@/lib/db';
import { getAssets, putAsset, replaceAssets } from '@/lib/profiles';
import { createEmptyProfile } from '@/model/profile';
import { assetsForFile, assetsToBlobs } from './assets';
import { decodeFile, encodeFile } from './codec';
import { withNodeBlob } from '@/test/nodeBlob';

withNodeBlob();

const bytes = async (blob: Blob) => [...new Uint8Array(await blob.arrayBuffer())];

describe('photo and signature in .govtrabaho files', () => {
  beforeEach(() => setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`)));

  it('round-trips both images from one device to another', async () => {
    const profile = createEmptyProfile();
    profile.declaration.photoAssetId = 'photo-abc';
    profile.declaration.signatureAssetId = 'sig-def';
    const photo = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3])], { type: 'image/jpeg' });
    const sig = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 9])], { type: 'image/png' });
    await putAsset(profile.id, 'photo-abc', photo);
    await putAsset(profile.id, 'sig-def', sig);

    const file = await encodeFile(profile, await assetsForFile(profile.id));
    const decoded = await decodeFile(file, async () => null);
    expect(Object.keys(decoded.assets).sort()).toEqual(['photo-abc', 'sig-def']);

    // Open it on a "fresh device".
    setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`));
    await replaceAssets(decoded.profile.id, assetsToBlobs(decoded.assets));
    const opened = await getAssets(decoded.profile.id);
    const { photoAssetId, signatureAssetId } = decoded.profile.declaration;
    expect(opened[photoAssetId!]?.type).toBe('image/jpeg');
    expect(await bytes(opened[photoAssetId!]!)).toEqual(await bytes(photo));
    expect(opened[signatureAssetId!]?.type).toBe('image/png');
    expect(await bytes(opened[signatureAssetId!]!)).toEqual(await bytes(sig));
  });

  it('leaves out stored blobs that are not allowed image types', async () => {
    await putAsset('p', 'x', new Blob(['<svg/>'], { type: 'image/svg+xml' }));
    expect(await assetsForFile('p')).toEqual({});
  });
});
