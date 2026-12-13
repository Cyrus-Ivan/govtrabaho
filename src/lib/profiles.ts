import { getDb } from './db';
import { profileSchema, type Profile } from '@/model/schema';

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
  await db.transaction('rw', db.profiles, db.assets, async () => {
    await db.profiles.delete(id);
    await db.assets.where('profileId').equals(id).delete();
  });
}

/** "Delete all my data on this device" (plan FR-8.3). */
export async function deleteAllData(): Promise<void> {
  const db = getDb();
  await db.transaction('rw', db.profiles, db.assets, async () => {
    await db.profiles.clear();
    await db.assets.clear();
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
