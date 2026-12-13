import { PROFILE_SCHEMA_VERSION } from '@/model/constants';

/**
 * Profile data-model migrations. Each entry upgrades a profile from version N to N + 1.
 * Add one whenever PROFILE_SCHEMA_VERSION is bumped, so old save files always open.
 */
export type Migration = (profile: Record<string, unknown>) => Record<string, unknown>;

export const MIGRATIONS: Record<number, Migration> = {};

export function migrateProfile(
  raw: unknown,
  fromVersion: number,
  toVersion: number = PROFILE_SCHEMA_VERSION,
  registry: Record<number, Migration> = MIGRATIONS,
): unknown {
  let profile = raw as Record<string, unknown>;
  for (let v = fromVersion; v < toVersion; v++) {
    const step = registry[v];
    if (!step) throw new Error(`No migration from profile schema version ${v}`);
    profile = { ...step(profile), schemaVersion: v + 1 };
  }
  return profile;
}
