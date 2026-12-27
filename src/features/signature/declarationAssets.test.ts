import { GovTrabahoDB, setDb } from '@/lib/db';
import { getAssets, getProfile } from '@/lib/profiles';
import { createEmptyProfile } from '@/model/profile';
import { useSession } from '@/stores/session';
import { newAssetId, removeDeclarationAsset, setDeclarationAsset } from './declarationAssets';
import { withNodeBlob } from '@/test/nodeBlob';

withNodeBlob();

const jpeg = (n: number) => new Blob([new Uint8Array(n)], { type: 'image/jpeg' });
const png = () => new Blob([new Uint8Array([1])], { type: 'image/png' });

describe('photo and signature assets', () => {
  beforeEach(() => {
    setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`));
    useSession.setState({ profile: createEmptyProfile(), status: 'ready' });
  });
  afterEach(() => useSession.getState().reset());

  const declaration = () => useSession.getState().profile!.declaration;
  const stored = async () => Object.keys(await getAssets(useSession.getState().profile!.id));

  it('makes ids with the kind as prefix', () => {
    expect(newAssetId('photo')).toMatch(/^photo-[0-9a-f]{16}$/);
    expect(newAssetId('signature')).toMatch(/^sig-[0-9a-f]{16}$/);
  });

  it('stores a photo, replaces it (deleting the old one) and removes it', async () => {
    await setDeclarationAsset('photo', jpeg(10));
    const first = declaration().photoAssetId!;
    expect(first).toMatch(/^photo-/);
    expect(await stored()).toEqual([first]);
    // Saved to the profile store too, not just in memory.
    const saved = await getProfile(useSession.getState().profile!.id);
    expect(saved?.declaration.photoAssetId).toBe(first);

    await setDeclarationAsset('signature', png());
    await setDeclarationAsset('photo', jpeg(20));
    const second = declaration().photoAssetId!;
    expect(second).not.toBe(first);
    expect((await stored()).sort()).toEqual([second, declaration().signatureAssetId!].sort());
    expect((await getAssets(useSession.getState().profile!.id))[second]?.size).toBe(20);

    await removeDeclarationAsset('photo');
    expect(declaration().photoAssetId).toBeNull();
    expect(await stored()).toEqual([declaration().signatureAssetId]);
  });
});
