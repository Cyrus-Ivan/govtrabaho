import { OpenGovJobsDB, setDb } from '@/lib/db';
import { getProfile } from '@/lib/profiles';
import { AUTOSAVE_DELAY_MS, useSession } from './session';

describe('session store autosave', () => {
  beforeEach(() => {
    localStorage.clear();
    setDb(new OpenGovJobsDB(`test-${crypto.randomUUID()}`));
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
