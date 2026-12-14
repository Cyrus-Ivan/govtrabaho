import { GovTrabahoDB, setDb } from './db';
import {
  deleteAllData,
  deleteAsset,
  deleteProfile,
  getAsset,
  getAssets,
  getProfile,
  listProfiles,
  putAsset,
  saveProfile,
} from './profiles';
import { createEmptyProfile } from '@/model/profile';
import { withNodeBlob } from '@/test/nodeBlob';

describe('profile repository (IndexedDB)', () => {
  beforeEach(() => setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`)));

  it('saves, reads and lists most recent first', async () => {
    const a = createEmptyProfile(new Date('2026-01-01T00:00:00Z'));
    const b = createEmptyProfile(new Date('2026-06-01T00:00:00Z'));
    await saveProfile(a);
    await saveProfile(b);
    expect((await getProfile(a.id))?.id).toBe(a.id);
    expect((await listProfiles()).map((p) => p.id)).toEqual([b.id, a.id]);
  });

  it('refuses to store an invalid profile', async () => {
    const p = createEmptyProfile();
    p.personal.birthDate = 'yesterday';
    await expect(saveProfile(p)).rejects.toThrow();
  });

  it('deletes one or all profiles', async () => {
    const a = createEmptyProfile();
    const b = createEmptyProfile();
    await saveProfile(a);
    await saveProfile(b);
    await deleteProfile(a.id);
    expect(await getProfile(a.id)).toBeNull();
    await deleteAllData();
    expect(await listProfiles()).toEqual([]);
  });
});

withNodeBlob();

describe('profile assets', () => {
  beforeEach(() => setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`)));

  it('puts, reads and deletes one asset without touching others', async () => {
    const photo = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' });
    const sig = new Blob([new Uint8Array([4, 5])], { type: 'image/png' });
    await putAsset('p1', 'photo-a', photo);
    await putAsset('p1', 'sig-a', sig);
    await putAsset('p2', 'photo-a', sig);
    expect((await getAsset('p1', 'photo-a'))?.size).toBe(3);
    expect(Object.keys(await getAssets('p1')).sort()).toEqual(['photo-a', 'sig-a']);

    await deleteAsset('p1', 'photo-a');
    expect(await getAsset('p1', 'photo-a')).toBeNull();
    expect(Object.keys(await getAssets('p1'))).toEqual(['sig-a']);
    expect((await getAsset('p2', 'photo-a'))?.type).toBe('image/png');
  });

  it('deletes a profile’s assets with the profile', async () => {
    const p = createEmptyProfile();
    await saveProfile(p);
    await putAsset(p.id, 'photo-a', new Blob(['x'], { type: 'image/jpeg' }));
    await deleteProfile(p.id);
    expect(await getAssets(p.id)).toEqual({});
  });
});
