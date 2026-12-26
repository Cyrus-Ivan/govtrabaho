import { getDb, type FileRow } from './db';
import { profileSchema, type Profile } from '@/model/schema';
import { clampLabel, newId } from '@/model/profile';

/** Profile repository on top of IndexedDB (plan §5.6). */

export async function listProfiles(): Promise<Profile[]> {
  const rows = await getDb().profiles.orderBy('updatedAt').reverse().toArray();
  return rows.flatMap((r) => {
    const parsed = profileSchema.safeParse(r.profile);
    return parsed.success ? [parsed.data] : [];
  });
}

export async function getProfile(id: string): Promise<Profile | null> {
  const row = await getDb().profiles.get(id);
  if (!row) return null;
  const parsed = profileSchema.safeParse(row.profile);
  return parsed.success ? parsed.data : null;
}

export async function saveProfile(profile: Profile): Promise<void> {
  const valid = profileSchema.parse(profile);
  await getDb().profiles.put({ id: valid.id, updatedAt: valid.meta.updatedAt, profile: valid });
}

export async function deleteProfile(id: string): Promise<void> {
  const db = getDb();
  await db.transaction('rw', db.profiles, db.assets, db.files, async () => {
    await db.profiles.delete(id);
    await db.assets.where('profileId').equals(id).delete();
    await db.files.delete(id);
  });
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
  const assets = await getAssets(id);
  await saveProfile(copy);
  await replaceAssets(copy.id, assets);
  return copy;
}

/** Images (photo, e-signature) belonging to a profile, keyed by asset id. */
export async function getAssets(profileId: string): Promise<Record<string, Blob>> {
  const rows = await getDb().assets.where('profileId').equals(profileId).toArray();
  return Object.fromEntries(rows.map((r) => [r.assetId, r.blob]));
}

export async function getAsset(profileId: string, assetId: string): Promise<Blob | null> {
  return (await getDb().assets.get(`${profileId}/${assetId}`))?.blob ?? null;
}

/** Store one asset (e.g. a new photo), replacing any with the same id. */
export async function putAsset(profileId: string, assetId: string, blob: Blob): Promise<void> {
  await getDb().assets.put({
    key: `${profileId}/${assetId}`,
    profileId,
    assetId,
    type: blob.type,
    blob,
  });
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
  await db.transaction('rw', db.assets, async () => {
    await db.assets.where('profileId').equals(profileId).delete();
    await db.assets.bulkPut(
      Object.entries(assets).map(([assetId, blob]) => ({
        key: `${profileId}/${assetId}`,
        profileId,
        assetId,
        type: blob.type,
        blob,
      })),
    );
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
