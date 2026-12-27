import { getDb, GovTrabahoDB, setDb } from './db';
import {
  deleteAllData,
  deleteAsset,
  deleteProfile,
  duplicateProfile,
  getAsset,
  getAssets,
  getProfile,
  listDocuments,
  listProfiles,
  listUnreadable,
  putAsset,
  putFileRecord,
  replaceAssets,
  renameProfile,
  saveProfile,
} from './profiles';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { MIGRATIONS } from '@/session/migrations';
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

  it('stores the bytes, because Safari cannot store a Blob in a private window', async () => {
    await putAsset('p1', 'photo-a', new Blob(['abc'], { type: 'image/jpeg' }));
    await replaceAssets('p2', { sig: new Blob(['de'], { type: 'image/png' }) });
    const rows = await getDb().assets.toArray();
    expect(rows.map((r) => [r.bytes?.byteLength, r.blob])).toEqual([
      [3, undefined],
      [2, undefined],
    ]);
  });

  it('still reads images stored as a Blob by an earlier version', async () => {
    const blob = new Blob(['abc'], { type: 'image/jpeg' });
    const row = { key: 'p1/old', profileId: 'p1', assetId: 'old', type: blob.type, blob };
    await getDb().assets.put(row);
    expect((await getAsset('p1', 'old'))?.size).toBe(3);
    expect((await getAssets('p1')).old?.type).toBe('image/jpeg');
  });

  it('deletes a profile’s assets with the profile', async () => {
    const p = createEmptyProfile();
    await saveProfile(p);
    await putAsset(p.id, 'photo-a', new Blob(['x'], { type: 'image/jpeg' }));
    await deleteProfile(p.id);
    expect(await getAssets(p.id)).toEqual({});
  });
});

describe('documents', () => {
  beforeEach(() => setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`)));
  withNodeBlob();

  it('lists documents with the file each is linked to', async () => {
    const a = createEmptyProfile(new Date('2026-01-01T00:00:00Z'));
    const b = createEmptyProfile(new Date('2026-06-01T00:00:00Z'));
    await saveProfile(a);
    await saveProfile(b);
    await putFileRecord({
      profileId: a.id,
      name: 'PDS_A.govtrabaho',
      profileUpdatedAt: a.meta.updatedAt,
      savedAt: a.meta.updatedAt,
      encrypted: false,
    });
    const docs = await listDocuments();
    expect(docs.map((d) => [d.profile.id, d.file?.name ?? null])).toEqual([
      [b.id, null],
      [a.id, 'PDS_A.govtrabaho'],
    ]);
  });

  it('renames a document and marks it as changed', async () => {
    const p = createEmptyProfile(new Date('2026-01-01T00:00:00Z'));
    await saveProfile(p);
    const renamed = await renameProfile(p.id, '  For DepEd  ');
    expect(renamed?.meta.label).toBe('For DepEd');
    expect(renamed!.meta.updatedAt > p.meta.updatedAt).toBe(true);
    expect((await getProfile(p.id))?.meta.label).toBe('For DepEd');
    expect(await renameProfile('missing', 'x')).toBeNull();
  });

  it('copies a document and its images under a new id', async () => {
    const p = createEmptyProfile();
    p.personal.name.surname = 'Reyes';
    await saveProfile(p);
    await putAsset(p.id, 'photo-a', new Blob(['x'], { type: 'image/jpeg' }));

    const copy = await duplicateProfile(p.id, 'REYES (copy)');
    expect(copy).not.toBeNull();
    expect(copy!.id).not.toBe(p.id);
    expect(copy!.meta.label).toBe('REYES (copy)');
    expect((await getProfile(copy!.id))?.personal.name.surname).toBe('Reyes');
    expect(Object.keys(await getAssets(copy!.id))).toEqual(['photo-a']);
    expect(Object.keys(await getAssets(p.id))).toEqual(['photo-a']);
    expect(await duplicateProfile('missing', 'x')).toBeNull();
  });
});

describe('documents this version cannot read', () => {
  beforeEach(() => setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`)));
  afterEach(() => void delete MIGRATIONS[0]);

  it('upgrades a document stored by an older version when it is read', async () => {
    const old = { ...createEmptyProfile(), schemaVersion: 0 };
    old.personal.name.surname = 'Santos';
    await putRaw(old);
    MIGRATIONS[0] = (p) => p;
    expect((await getProfile(old.id))?.schemaVersion).toBe(1);
    expect(await listUnreadable()).toEqual([]);
  });

  it('lists what it cannot open with its data, instead of hiding it', async () => {
    const newer = { ...createEmptyProfile(), schemaVersion: 99 };
    await putRaw(newer);
    expect(await listProfiles()).toEqual([]);
    expect(await listUnreadable()).toEqual([
      { id: newer.id, updatedAt: newer.meta.updatedAt, data: newer },
    ]);
  });

  const putRaw = (raw: { id: string; meta: { updatedAt: string } }) =>
    getDb().profiles.put({ id: raw.id, updatedAt: raw.meta.updatedAt, profile: raw as Profile });
});
