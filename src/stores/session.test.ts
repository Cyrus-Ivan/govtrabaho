import { getDb, GovTrabahoDB, setDb } from '@/lib/db';
import { deleteProfile, getProfile, listProfiles, saveProfile } from '@/lib/profiles';
import { AUTOSAVE_DELAY_MS, SAVE_RETRY_MS, useSession } from './session';

describe('session store autosave', () => {
  beforeEach(() => {
    localStorage.clear();
    setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`));
    useSession.getState().reset();
  });

  it('creates a profile and autosaves edits to IndexedDB', async () => {
    const profile = await useSession.getState().startNew();
    useSession.getState().update((p) => {
      p.personal.name.surname = 'Santos';
    });
    expect(useSession.getState().saveState).toBe('saving');
    await new Promise((r) => setTimeout(r, AUTOSAVE_DELAY_MS + 100));
    expect(useSession.getState().saveState).toBe('saved');
    expect((await getProfile(profile.id))?.personal.name.surname).toBe('Santos');
  });

  it('restores the last profile on init', async () => {
    const profile = await useSession.getState().startNew();
    useSession.getState().reset();
    await useSession.getState().init();
    expect(useSession.getState().profile?.id).toBe(profile.id);
  });

  it('switching version keeps data and pairs the WES', async () => {
    await useSession.getState().startNew();
    useSession.getState().update((p) => {
      p.personal.name.firstName = 'Maria';
    });
    useSession.getState().setPdsVersion('pds-2017');
    const p = useSession.getState().profile!;
    expect(p.meta.pdsVersion).toBe('pds-2017');
    expect(p.meta.wesVersion).toBe('wes-2017');
    expect(p.personal.name.firstName).toBe('Maria');
    await useSession.getState().flush();
  });
});

describe('session store: file state', () => {
  beforeEach(() => {
    localStorage.clear();
    setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`));
    useSession.getState().reset();
  });

  it('a new PDS is not saved to a file; saving clears it; editing sets it again', async () => {
    const profile = await useSession.getState().startNew();
    expect(useSession.getState().fileDirty).toBe(true);
    expect(useSession.getState().file).toBeNull();

    useSession.getState().markFileSaved({
      name: 'PDS.govtrabaho',
      profileUpdatedAt: profile.meta.updatedAt,
      encrypted: false,
    });
    expect(useSession.getState().fileDirty).toBe(false);
    expect(useSession.getState().dirtySince).toBeNull();

    await new Promise((r) => setTimeout(r, 5));
    useSession.getState().update((p) => {
      p.personal.birthPlace = 'Quezon City';
    });
    expect(useSession.getState().fileDirty).toBe(true);
    expect(useSession.getState().dirtySince).not.toBeNull();
    await useSession.getState().flush();
  });

  it('remembers the file link across reloads', async () => {
    const profile = await useSession.getState().startNew();
    const { putFileRecord } = await import('@/lib/profiles');
    await putFileRecord({
      profileId: profile.id,
      name: 'Juan.govtrabaho',
      profileUpdatedAt: profile.meta.updatedAt,
      savedAt: new Date().toISOString(),
      encrypted: true,
    });
    useSession.getState().reset();
    await useSession.getState().init();
    const s = useSession.getState();
    expect(s.file).toEqual({
      name: 'Juan.govtrabaho',
      profileUpdatedAt: profile.meta.updatedAt,
      encrypted: true,
    });
    expect(s.fileDirty).toBe(false);
  });

  it('keeps the letters chosen for the PDS with the document', async () => {
    const { id } = await useSession.getState().startNew();
    expect(useSession.getState().profile?.meta.uppercase).toBe(true);
    useSession.getState().setUppercase(false);
    await useSession.getState().flush();
    expect((await getProfile(id))?.meta.uppercase).toBe(false);
  });

  it('switches between PDS in this browser', async () => {
    const first = await useSession.getState().startNew();
    const second = await useSession.getState().startNew();
    expect(useSession.getState().profile?.id).toBe(second.id);
    expect(await useSession.getState().switchProfile(first.id)).toBe(true);
    expect(useSession.getState().profile?.id).toBe(first.id);
    expect(await useSession.getState().switchProfile('missing')).toBe(false);
  });
});

describe('session store: two tabs', () => {
  beforeEach(() => {
    localStorage.clear();
    setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`));
    useSession.getState().reset();
  });

  const type = (surname: string) =>
    useSession.getState().update((p) => void (p.personal.name.surname = surname));

  /** What another tab does: it writes its own copy straight to storage. */
  async function otherTabSaves(id: string, surname: string) {
    const stored = (await getProfile(id))!;
    stored.personal.name.surname = surname;
    stored.meta.updatedAt = new Date(Date.now() + 1000).toISOString();
    await saveProfile(stored);
  }

  it('does not overwrite what another tab saved, and can keep both', async () => {
    const { id } = await useSession.getState().startNew();
    await otherTabSaves(id, 'Reyes');
    type('Santos');
    await useSession.getState().flush();
    expect(useSession.getState().conflict).toBe('changed');
    expect((await getProfile(id))?.personal.name.surname).toBe('Reyes');

    const copyId = await useSession.getState().keepAsCopy();
    expect((await getProfile(copyId!))?.personal.name.surname).toBe('Santos');
    expect((await getProfile(id))?.personal.name.surname).toBe('Reyes');
    expect(useSession.getState().conflict).toBeNull();
  });

  it('can switch to the other tab’s version, and saves again after that', async () => {
    const { id } = await useSession.getState().startNew();
    await otherTabSaves(id, 'Reyes');
    type('Santos');
    await useSession.getState().flush();
    await useSession.getState().loadStored();
    expect(useSession.getState().profile?.personal.name.surname).toBe('Reyes');
    type('Cruz');
    await useSession.getState().flush();
    expect((await getProfile(id))?.personal.name.surname).toBe('Cruz');
  });

  it('does not bring back a document another tab removed', async () => {
    const { id } = await useSession.getState().startNew();
    await deleteProfile(id);
    type('Santos');
    await useSession.getState().flush();
    expect(useSession.getState().conflict).toBe('deleted');
    expect(await listProfiles()).toEqual([]);
  });

  it('keeps saving when edits come in while a save is running', async () => {
    const { id } = await useSession.getState().startNew();
    type('S');
    const first = useSession.getState().flush();
    type('Santos');
    await Promise.all([first, useSession.getState().flush()]);
    expect(useSession.getState().conflict).toBeNull();
    expect((await getProfile(id))?.personal.name.surname).toBe('Santos');
  });
});

describe('session store: storage failures', () => {
  beforeEach(() => {
    localStorage.clear();
    setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`));
    useSession.getState().reset();
  });
  afterEach(() => vi.restoreAllMocks());

  it('reports storage it cannot read, and loads the document on a retry', async () => {
    const { id } = await useSession.getState().startNew();
    useSession.setState({ status: 'loading', profile: null });
    vi.spyOn(getDb().profiles, 'get').mockRejectedValueOnce(new Error('blocked'));
    await useSession.getState().init();
    expect(useSession.getState().status).toBe('error');
    await useSession.getState().init();
    expect(useSession.getState().profile?.id).toBe(id);
  });

  it('tries a failed save again without another edit', async () => {
    const { id } = await useSession.getState().startNew();
    vi.spyOn(getDb().profiles, 'put').mockRejectedValueOnce(new Error('QuotaExceededError'));
    useSession.getState().update((p) => void (p.personal.name.surname = 'Santos'));
    await useSession.getState().flush();
    expect(useSession.getState().saveState).toBe('error');
    await vi.waitFor(() => expect(useSession.getState().saveState).toBe('saved'), {
      timeout: SAVE_RETRY_MS + 1000,
    });
    expect((await getProfile(id))?.personal.name.surname).toBe('Santos');
  }, 10_000);
});
