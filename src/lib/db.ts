import Dexie, { type EntityTable } from 'dexie';
import type { Profile } from '@/model/schema';

/** A stored profile row. The full profile is kept as-is; a few fields are indexed. */
export interface ProfileRow {
  id: string;
  updatedAt: string;
  profile: Profile;
}

/** Binary assets (photo, e-signature) kept out of the profile JSON. Key: `${profileId}/${assetId}`. */
export interface AssetRow {
  key: string;
  profileId: string;
  assetId: string;
  type: string;
  blob: Blob;
}

/** The `.govtrabaho` file a profile was last saved to or opened from. */
export interface FileRow {
  profileId: string;
  name: string;
  /** profile.meta.updatedAt at the moment of the last file save/open; later edits mean "unsaved". */
  profileUpdatedAt: string;
  savedAt: string;
  encrypted: boolean;
  /** File System Access handle (Chrome/Edge desktop) so Save can write back to the same file. */
  handle?: FileSystemFileHandle;
}

export class GovTrabahoDB extends Dexie {
  profiles!: EntityTable<ProfileRow, 'id'>;
  assets!: EntityTable<AssetRow, 'key'>;
  files!: EntityTable<FileRow, 'profileId'>;

  constructor(name = 'govtrabaho') {
    super(name);
    this.version(1).stores({
      profiles: 'id, updatedAt',
      assets: 'id, profileId',
    });
    // v2: assets keyed per profile (no rows existed in v1), and saved-file metadata.
    this.version(2).stores({
      assets: null,
    });
    this.version(3).stores({
      profiles: 'id, updatedAt',
      assets: 'key, profileId',
      files: 'profileId',
    });
  }
}

let instance: GovTrabahoDB | null = null;

export function getDb(): GovTrabahoDB {
  instance ??= new GovTrabahoDB();
  return instance;
}

/** Test helper: swap the database (e.g. a fresh fake-indexeddb instance). */
export function setDb(db: GovTrabahoDB | null): void {
  instance = db;
}
