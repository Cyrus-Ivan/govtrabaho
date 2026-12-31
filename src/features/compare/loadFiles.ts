import { newId, type Profile } from '@/model/profile';
import { assetsToBlobs } from '@/session/assets';
import { sha256Checksum } from '@/session/checksum';
import { decodeFile, FileError, type FileErrorCode } from '@/session/codec';
import { stripExtension } from '@/session/fileSystem';
import { fullName } from './rows';

/** A file read for comparing. Only ever in memory: never stored in this browser. */
export interface ComparedFile {
  /** Not the document's id: two versions of a PDS share one. */
  key: string;
  fileName: string;
  /** The same for two copies of one file. */
  fingerprint: string;
  profile: Profile;
  images: Record<string, Blob>;
}

/** The person's name, or the file's when the name is still blank. */
export const personName = (f: ComparedFile) =>
  fullName(f.profile.personal.name) || stripExtension(f.fileName);

/** By person, and versions of one person's PDS by file name ("v2" before "v10"). */
export const byName = (a: ComparedFile, b: ComparedFile, language: string) =>
  personName(a).localeCompare(personName(b), language) ||
  a.fileName.localeCompare(b.fileName, language, { numeric: true });

export type NotAdded = { fileName: string; reason: FileErrorCode | 'duplicate' };

/**
 * Read files one by one, handing over each as soon as it is read. Protected files come last, so a
 * question about one passphrase never keeps the other files waiting. A file that cannot be read, or
 * whose passphrase the user does not have, never stops the others.
 */
export async function loadFiles(
  files: File[],
  known: ReadonlySet<string>,
  askPassphrase: (fileName: string, attempt: number) => Promise<string | null>,
  onAdded: (file: ComparedFile) => void,
): Promise<NotAdded[]> {
  const notAdded: NotAdded[] = [];
  const seen = new Set(known);
  const read = async (file: File, ask: (attempt: number) => Promise<string | null>) => {
    const fileName = file.name;
    try {
      const { profile, assets, savedAt } = await decodeFile(file, ask);
      const fingerprint = await sha256Checksum({ profile, assets, savedAt });
      if (seen.has(fingerprint)) {
        notAdded.push({ fileName, reason: 'duplicate' });
        return;
      }
      seen.add(fingerprint);
      onAdded({ key: newId(), fileName, fingerprint, profile, images: assetsToBlobs(assets) });
    } catch (e) {
      notAdded.push({ fileName, reason: e instanceof FileError ? e.code : 'not-govtrabaho' });
    }
  };

  const locked: File[] = [];
  for (const file of files) {
    let isLocked = false;
    await read(file, () => {
      isLocked = true;
      return Promise.resolve(null);
    });
    if (isLocked) {
      // Reported as cancelled for now; asked about below.
      notAdded.pop();
      locked.push(file);
    }
  }
  for (const file of locked) await read(file, (attempt) => askPassphrase(file.name, attempt));
  return notAdded;
}
