import { OpenGovJobsDB, setDb } from './db';
import { deleteAllData, deleteProfile, getProfile, listProfiles, saveProfile } from './profiles';
import { createEmptyProfile } from '@/model/profile';

describe('profile repository (IndexedDB)', () => {
  beforeEach(() => setDb(new OpenGovJobsDB(`test-${crypto.randomUUID()}`)));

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
