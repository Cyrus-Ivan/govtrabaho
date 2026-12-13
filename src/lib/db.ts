import Dexie, { type EntityTable } from 'dexie';
import type { Profile } from '@/model/schema';

/** A stored profile row. The full profile is kept as-is; a few fields are indexed. */
export interface ProfileRow {
  id: string;
  updatedAt: string;
  profile: Profile;
}

/** Binary assets (photo, e-signature) kept out of the profile JSON. */
export interface AssetRow {
  id: string;
  profileId: string;
  type: string;
  blob: Blob;
}

export class OpenGovJobsDB extends Dexie {
  profiles!: EntityTable<ProfileRow, 'id'>;
  assets!: EntityTable<AssetRow, 'id'>;

  constructor(name = 'opengovjobs') {
    super(name);
    this.version(1).stores({
      profiles: 'id, updatedAt',
      assets: 'id, profileId',
    });
  }
}

let instance: OpenGovJobsDB | null = null;

export function getDb(): OpenGovJobsDB {
  instance ??= new OpenGovJobsDB();
  return instance;
}

/** Test helper: swap the database (e.g. a fresh fake-indexeddb instance). */
export function setDb(db: OpenGovJobsDB | null): void {
  instance = db;
}
