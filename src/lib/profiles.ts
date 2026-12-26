import { migrateProfile } from '@/session/migrations';
import { getDb, type AssetRow, type FileRow, type ProfileRow } from './db';
import { tellOtherTabs } from './tabs';
import { profileSchema, type Profile } from '@/model/schema';
import { clampLabel, newId } from '@/model/profile';

/** Profile repository on top of IndexedDB (plan §5.6). */

/** A stored row in the current data model, or null when it cannot be read. */
function readRow(row: ProfileRow): Profile | null {
  try {
    const stored: unknown = row.profile;
    const version = (stored as { schemaVersion?: unknown }).schemaVersion;
    const parsed = profileSchema.safeParse(
      migrateProfile(stored, typeof version === 'number' ? version : 1),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function listProfiles(): Promise<Profile[]> {
  const rows = await getDb().profiles.orderBy('updatedAt').reverse().toArray();
  return rows.flatMap((row) => readRow(row) ?? []);
}

export async function getProfile(id: string): Promise<Profile | null> {
  const row = await getDb().profiles.get(id);
  return row ? readRow(row) : null;
}

/** A stored document this version cannot open, e.g. written by a newer one. */
export interface UnreadableDocument {
  id: string;
  updatedAt: string;
  /** Everything that is stored, so the user can keep it. */
  data: unknown;
}

export async function listUnreadable(): Promise<UnreadableDocument[]> {
  const rows = await getDb().profiles.toArray();
  return rows
    .filter((row) => !readRow(row))
    .map((row) => ({ id: row.id, updatedAt: row.updatedAt, data: row.profile }));
}

/** Another tab changed or removed the document since this one read it. Nothing was written. */
export class StaleProfileError extends Error {
  readonly reason: 'changed' | 'deleted';
  constructor(reason: 'changed' | 'deleted') {
    super(`The stored document was ${reason} elsewhere`);
    this.name = 'StaleProfileError';
    this.reason = reason;
  }
}

/**
 * Store a document. With `basedOn` (the `updatedAt` last read or written), it is written only if
 * the stored copy is still that one.
 */
export async function saveProfile(profile: Profile, basedOn?: string): Promise<void> {
  const valid = profileSchema.parse(profile);
  const db = getDb();
  const row = { id: valid.id, updatedAt: valid.meta.updatedAt, profile: valid };
  if (basedOn === undefined) {
    await db.profiles.put(row);
  } else {
    await db.transaction('rw', db.profiles, async () => {
      const stored = await db.profiles.get(valid.id);
      if (!stored) throw new StaleProfileError('deleted');
      if (stored.updatedAt !== basedOn) throw new StaleProfileError('changed');
      await db.profiles.put(row);
    });
  }
  tellOtherTabs({ type: 'changed', id: valid.id });
}

/**
 * Store a document opened from a file with its images and file record: all of it or, when the
 * browser runs out of space, none of it.
 */
export async function storeDocument(
  profile: Profile,
  assets: Record<string, Blob>,
  file: FileRow | null,
): Promise<void> {
  const valid = profileSchema.parse(profile);
  const db = getDb();
  // Before the transaction: it would end while the images are read.
  const rows = await assetRows(valid.id, assets);
  await db.transaction('rw', db.profiles, db.assets, db.files, async () => {
    await db.profiles.put({ id: valid.id, updatedAt: valid.meta.updatedAt, profile: valid });
    await db.assets.where('profileId').equals(valid.id).delete();
    await db.assets.bulkPut(rows);
    if (file) await db.files.put(file);
  });
  tellOtherTabs({ type: 'changed', id: valid.id });
}

export async function deleteProfile(id: string): Promise<void> {
  const db = getDb();
  await db.transaction('rw', db.profiles, db.assets, db.files, async () => {
    await db.profiles.delete(id);
    await db.assets.where('profileId').equals(id).delete();
    await db.files.delete(id);
  });
  tellOtherTabs({ type: 'deleted', id });
}

/** A stored document with the `.govtrabaho` file it is linked to, for the documents page. */
export interface DocumentSummary {
  profile: Profile;
  file: FileRow | null;
}

export async function listDocuments(): Promise<DocumentSummary[]> {
  const profiles = await listProfiles();
  const files = await getDb().files.bulkGet(profiles.map((p) => p.id));
  return profiles.map((profile, i) => ({ profile, file: files[i] ?? null }));
}

/** Set a stored document's name. Counts as a change, so a linked file shows unsaved changes. */
export async function renameProfile(id: string, label: string): Promise<Profile | null> {
  const profile = await getProfile(id);
  if (!profile) return null;
  profile.meta.label = clampLabel(label);
  profile.meta.updatedAt = new Date().toISOString();
  await saveProfile(profile);
  return profile;
}

/** Copy a stored document and its images under a new id. The copy is not linked to any file. */
export async function duplicateProfile(id: string, label: string): Promise<Profile | null> {
  const source = await getProfile(id);
  if (!source) return null;
  const now = new Date().toISOString();
  const copy = structuredClone(source);
  copy.id = newId();
  copy.meta.label = clampLabel(label);
  copy.meta.createdAt = now;
  copy.meta.updatedAt = now;
  await storeDocument(copy, await getAssets(id), null);
  return copy;
}

async function assetRow(profileId: string, assetId: string, blob: Blob): Promise<AssetRow> {
  const bytes = await blob.arrayBuffer();
  return { key: `${profileId}/${assetId}`, profileId, assetId, type: blob.type, bytes };
}

const assetRows = (profileId: string, assets: Record<string, Blob>) =>
  Promise.all(Object.entries(assets).map(([id, blob]) => assetRow(profileId, id, blob)));

const blobOf = (row: AssetRow): Blob =>
  row.bytes ? new Blob([row.bytes], { type: row.type }) : row.blob!;

/** Images (photo, e-signature) belonging to a profile, keyed by asset id. */
export async function getAssets(profileId: string): Promise<Record<string, Blob>> {
  const rows = await getDb().assets.where('profileId').equals(profileId).toArray();
  return Object.fromEntries(rows.map((r) => [r.assetId, blobOf(r)]));
}

export async function getAsset(profileId: string, assetId: string): Promise<Blob | null> {
  const row = await getDb().assets.get(`${profileId}/${assetId}`);
  return row ? blobOf(row) : null;
}

/** Store one asset (e.g. a new photo), replacing any with the same id. */
export async function putAsset(profileId: string, assetId: string, blob: Blob): Promise<void> {
  await getDb().assets.put(await assetRow(profileId, assetId, blob));
}

export async function deleteAsset(profileId: string, assetId: string): Promise<void> {
  await getDb().assets.delete(`${profileId}/${assetId}`);
}

/** Replace all assets of a profile. */
export async function replaceAssets(
  profileId: string,
  assets: Record<string, Blob>,
): Promise<void> {
  const db = getDb();
  const rows = await assetRows(profileId, assets);
  await db.transaction('rw', db.assets, async () => {
    await db.assets.where('profileId').equals(profileId).delete();
    await db.assets.bulkPut(rows);
  });
}

export async function getFileRecord(profileId: string): Promise<FileRow | null> {
  return (await getDb().files.get(profileId)) ?? null;
}

export async function putFileRecord(record: FileRow): Promise<void> {
  try {
    await getDb().files.put(record);
  } catch {
    // Some browsers cannot store file handles; keep the metadata without it.
    const { handle: _handle, ...rest } = record;
    await getDb().files.put(rest);
  }
}

/** "Delete all my data in this browser" (plan FR-8.3). */
export async function deleteAllData(): Promise<void> {
  const db = getDb();
  await db.transaction('rw', db.profiles, db.assets, db.files, async () => {
    await db.profiles.clear();
    await db.assets.clear();
    await db.files.clear();
  });
  tellOtherTabs({ type: 'cleared' });
}

/** Ask the browser not to evict our storage. Best effort; returns whether it is persisted. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
