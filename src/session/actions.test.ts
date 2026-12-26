import { GovTrabahoDB, getDb, setDb } from '@/lib/db';
import { getProfile } from '@/lib/profiles';
import { LABEL_MAX } from '@/model/constants';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useFileUi } from '@/stores/fileUi';
import { useSession } from '@/stores/session';
import { withNodeBlob } from '@/test/nodeBlob';
import { openBlob } from './actions';
import { encodeFile } from './codec';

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
    expect(dialog()).toEqual({ kind: 'error', problem: 'storage-failed' });
    expect(useFileUi.getState().busy).toBe(false);
    expect(session().profile).toBeNull();
  });
});
