import { GovTrabahoDB, getDb, setDb } from '@/lib/db';
import { getProfile, putFileRecord, saveProfile } from '@/lib/profiles';
import { LABEL_MAX } from '@/model/constants';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useFileUi } from '@/stores/fileUi';
import { useSession } from '@/stores/session';
import { withNodeBlob } from '@/test/nodeBlob';
import { openBlob, saveAs } from './actions';
import { encodeFile } from './codec';
import * as fileSystem from './fileSystem';

vi.mock('./fileSystem', { spy: true });
vi.mock('@/app/router', () => ({ router: { navigate: vi.fn(() => Promise.resolve()) } }));

const session = () => useSession.getState();
const dialog = () => useFileUi.getState().dialog;

function applicant(surname: string, at: string): Profile {
  const p = createEmptyProfile(new Date(at));
  p.personal.name.surname = surname;
  return p;
}

withNodeBlob();

beforeEach(() => {
  localStorage.clear();
  setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`));
  session().reset();
  useFileUi.setState({ dialog: null, busy: false });
});

describe('opening a file', () => {
  it('opens a file whose name is longer than a document name may be', async () => {
    const p = applicant('Santos', '2026-01-01T00:00:00Z');
    await openBlob(await encodeFile(p), `${'Application '.repeat(20)}.govtrabaho`);
    expect(dialog()).toBeNull();
    expect(session().profile?.meta.label.length).toBeLessThanOrEqual(LABEL_MAX);
    expect((await getProfile(p.id))?.personal.name.surname).toBe('Santos');
  });

  it('says so when this browser cannot store the document', async () => {
    const p = applicant('Santos', '2026-01-01T00:00:00Z');
    const file = await encodeFile(p);
    vi.spyOn(getDb().profiles, 'put').mockRejectedValue(new Error('QuotaExceededError'));
    await openBlob(file, 'PDS.govtrabaho');
    vi.restoreAllMocks();
    expect(await getProfile(p.id)).toBeNull();
    expect(dialog()).toEqual({ kind: 'error', problem: 'storage-failed' });
    expect(useFileUi.getState().busy).toBe(false);
    expect(session().profile).toBeNull();
  });

  /** Two devices edit the same document: this browser at 2 pm, the file at 3 pm. */
  async function editedInBothPlaces(backedUp: boolean) {
    const p = applicant('Santos', '2026-01-01T14:00:00Z');
    await saveProfile(p);
    if (backedUp)
      await putFileRecord({
        profileId: p.id,
        name: 'PDS.govtrabaho',
        profileUpdatedAt: p.meta.updatedAt,
        savedAt: p.meta.updatedAt,
        encrypted: false,
      });
    const newer = structuredClone(p);
    newer.personal.name.surname = 'Reyes';
    newer.meta.updatedAt = '2026-01-01T15:00:00.000Z';
    return { id: p.id, file: await encodeFile(newer) };
  }

  it('asks before a newer file replaces edits that are in no file', async () => {
    const { id, file } = await editedInBothPlaces(false);
    const opening = openBlob(file, 'PDS.govtrabaho');
    await vi.waitFor(() => expect(dialog()?.kind).toBe('conflict'));
    useFileUi.getState().close();
    await opening;
    expect((await getProfile(id))?.personal.name.surname).toBe('Santos');
  });

  it('still shows unsaved changes after keeping this copy over a newer file', async () => {
    const { file } = await editedInBothPlaces(false);
    const opening = openBlob(file, 'PDS.govtrabaho');
    await vi.waitFor(() => expect(dialog()?.kind).toBe('conflict'));
    const question = dialog();
    if (question?.kind === 'conflict') question.resolve('browser');
    await opening;
    expect(session().profile?.personal.name.surname).toBe('Santos');
    expect(session().fileDirty).toBe(true);
  });

  it('opens a newer file without asking when this copy is already in a file', async () => {
    const { id, file } = await editedInBothPlaces(true);
    await openBlob(file, 'PDS.govtrabaho');
    expect(dialog()).toBeNull();
    expect((await getProfile(id))?.personal.name.surname).toBe('Reyes');
  });
});

describe('saving to a file', () => {
  const save = () => saveAs({ name: 'For DepEd.govtrabaho', method: 'share' });

  function onPhone(share: () => Promise<void>) {
    vi.stubGlobal(
      'File',
      class {
        name = 'For DepEd.govtrabaho';
      },
    );
    Object.assign(navigator, { share });
    return vi.spyOn(fileSystem, 'downloadFile').mockImplementation(() => undefined);
  }

  it('does not rename the document when sharing is cancelled', async () => {
    await session().startNew();
    onPhone(() => Promise.reject(new DOMException('', 'AbortError')));
    expect(await save()).toBe(false);
    expect(session().profile?.meta.label).toBe('');
    expect(session().file).toBeNull();
  });

  it('downloads the file when the phone refuses to share it, and names the document', async () => {
    await session().startNew();
    const download = onPhone(() => Promise.reject(new DOMException('', 'NotAllowedError')));
    expect(await save()).toBe(true);
    expect(download).toHaveBeenCalledOnce();
    expect(session().profile?.meta.label).toBe('For DepEd');
    expect(session().fileDirty).toBe(false);
  });

  it('on an iPhone, counts as saved only once the file was taken', async () => {
    await session().startNew();
    vi.spyOn(fileSystem, 'isIOS').mockReturnValue(true);
    URL.createObjectURL = () => 'blob:test';
    const download = onPhone(() => Promise.resolve());
    for (const taken of [false, true]) {
      const saving = save();
      await vi.waitFor(() => expect(dialog()?.kind).toBe('ready'));
      expect(session().file).toBeNull();
      const ready = dialog();
      if (ready?.kind === 'ready') ready.resolve(taken);
      expect(await saving).toBe(taken);
      expect(session().profile?.meta.label).toBe(taken ? 'For DepEd' : '');
    }
    expect(session().file?.name).toBe('For DepEd.govtrabaho');
    expect(download).not.toHaveBeenCalled();
    vi.mocked(fileSystem.isIOS).mockRestore();
  });

  it('does not count a download in an in-app browser as saved', async () => {
    await session().startNew();
    vi.spyOn(fileSystem, 'isInAppBrowser').mockReturnValue(true);
    onPhone(() => Promise.resolve());
    expect(await save()).toBe(true);
    expect(session().file).toBeNull();
    vi.mocked(fileSystem.isInAppBrowser).mockRestore();
  });
});
