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

export class GovTrabahoDB extends Dexie {
  profiles!: EntityTable<ProfileRow, 'id'>;
  assets!: EntityTable<AssetRow, 'id'>;

  constructor(name = 'govtrabaho') {
    super(name);
    this.version(1).stores({
      profiles: 'id, updatedAt',
      assets: 'id, profileId',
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
