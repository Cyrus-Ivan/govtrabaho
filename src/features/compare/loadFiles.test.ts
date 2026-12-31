import { createEmptyProfile } from '@/model/profile';
import { encodeFile } from '@/session/codec';
import { withNodeBlob } from '@/test/nodeBlob';
import { byName, loadFiles, personName, type ComparedFile } from './loadFiles';

withNodeBlob();

async function file(surname: string, passphrase?: string, id?: string): Promise<File> {
  const p = createEmptyProfile();
  if (id) p.id = id;
  p.personal.name.surname = surname;
  const blob = await encodeFile(p, {}, { passphrase, iterations: 1 });
  return Object.assign(blob, { name: `${surname || 'Unnamed'}.govtrabaho` }) as unknown as File;
}
const junk = () => Object.assign(new Blob(['hello']), { name: 'photo.jpg' }) as unknown as File;
const noPassphrase = () => Promise.resolve(null);

async function load(
  files: File[],
  known = new Set<string>(),
  ask: (name: string, attempt: number) => Promise<string | null> = noPassphrase,
) {
  const added: ComparedFile[] = [];
  const notAdded = await loadFiles(files, known, ask, (f) => added.push(f));
  return { added, notAdded };
}

describe('loadFiles', () => {
  it('reads the good files and reports the others by name', async () => {
    const { added, notAdded } = await load(
      [await file('Santos'), junk(), await file('')],
      new Set(),
    );
    expect(added.map(personName)).toEqual(['SANTOS', 'Unnamed']);
    expect(notAdded).toEqual([{ fileName: 'photo.jpg', reason: 'not-govtrabaho' }]);
  });

  it('asks for the passphrase of each protected file, and skips only the one without', async () => {
    const asked: string[] = [];
    // The protected files come first here, but hold nothing up.
    const { added, notAdded } = await load(
      [await file('Reyes', 'secret-1'), await file('Cruz', 'secret-2'), await file('Lim')],
      new Set(),
      (name, attempt) => {
        asked.push(`${name} ${attempt}`);
        return Promise.resolve(name.startsWith('Reyes') ? null : attempt ? 'secret-2' : 'wrong');
      },
    );
    expect(asked).toEqual(['Reyes.govtrabaho 0', 'Cruz.govtrabaho 0', 'Cruz.govtrabaho 1']);
    expect(added.map(personName)).toEqual(['LIM', 'CRUZ']);
    expect(notAdded).toEqual([{ fileName: 'Reyes.govtrabaho', reason: 'cancelled' }]);
  });

  it('skips the same file, but keeps two versions of one document', async () => {
    const a = await file('Santos', undefined, 'shared');
    const b = await file('Reyes', undefined, 'shared');
    const first = await load([a, a, b], new Set(), noPassphrase);
    expect(first.added.map(personName)).toEqual(['SANTOS', 'REYES']);
    expect(new Set(first.added.map((x) => x.key)).size).toBe(2);
    expect(first.notAdded.map((n) => n.reason)).toEqual(['duplicate']);
    const again = await load([b], new Set(first.added.map((x) => x.fingerprint)));
    expect(again.added).toEqual([]);
  });

  it('orders by person, then by file name', async () => {
    const named = async (surname: string, name: string) =>
      Object.assign(await file(surname), { name }) as File;
    const { added } = await load(
      [
        await named('Santos', 'PDS v10.govtrabaho'),
        await named('Santos', 'PDS v2.govtrabaho'),
        await named('Reyes', 'Z.govtrabaho'),
      ],
      new Set(),
    );
    expect(added.sort((a, b) => byName(a, b, 'en')).map((f) => f.fileName)).toEqual([
      'Z.govtrabaho',
      'PDS v2.govtrabaho',
      'PDS v10.govtrabaho',
    ]);
  });
});
