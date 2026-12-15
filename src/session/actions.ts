import { router } from '@/app/router';
import { newId, profileDisplayName, type Profile } from '@/model/profile';
import {
  getFileRecord,
  getProfile,
  putFileRecord,
  replaceAssets,
  saveProfile,
} from '@/lib/profiles';
import {
  askConflict,
  askPassphrase,
  saveNudgeTip,
  showFileProblem,
  useFileUi,
} from '@/stores/fileUi';
import { usePrefs } from '@/stores/prefs';
import { useSession, type FileState } from '@/stores/session';
import { canonicalJson } from './checksum';
import { decodeFile, encodeFile, FileError, type DecodedFile } from './codec';
import { assetsForFile, assetsToBlobs } from './assets';
import {
  asDownloadFile,
  downloadFile,
  fileBaseName,
  pickFileToOpen,
  pickSaveLocation,
  shareFile,
  stripExtension,
  supportsFileSystemAccess,
  writeToHandle,
} from './fileSystem';

/** Passphrases live in memory only (per tab), so Save can re-encrypt without asking again. */
const passphrases = new Map<string, string>();

// ── Save ─────────────────────────────────────────────────────────────────────

export function openSaveDialog(): void {
  if (useSession.getState().profile) useFileUi.getState().show({ kind: 'save' });
}

async function recordSaved(
  profile: Profile,
  name: string,
  encrypted: boolean,
  handle?: FileSystemFileHandle,
): Promise<void> {
  const file: FileState = {
    name,
    profileUpdatedAt: profile.meta.updatedAt,
    encrypted,
    hasHandle: !!handle,
  };
  await putFileRecord({
    profileId: profile.id,
    name,
    profileUpdatedAt: profile.meta.updatedAt,
    savedAt: new Date().toISOString(),
    encrypted,
    ...(handle ? { handle } : {}),
  });
  useSession.getState().markFileSaved(file);
  const tip = saveNudgeTip(profile.id);
  const prefs = usePrefs.getState();
  if (prefs.dismissedTips.includes(tip)) {
    prefs.set({ dismissedTips: prefs.dismissedTips.filter((t) => t !== tip) });
  }
}

/**
 * Ctrl/⌘+S. Writes straight back to the current file when the browser allows it
 * (Chrome/Edge desktop); otherwise opens the Save dialog.
 */
export async function save(): Promise<void> {
  const session = useSession.getState();
  const profile = session.profile;
  if (!profile) return;
  await session.flush();
  const record = await getFileRecord(profile.id);
  const passphrase = passphrases.get(profile.id);
  // Renamed since the last save: ask, so the file gets the new name instead of keeping the old one.
  const renamed = !!record && stripExtension(record.name) !== fileBaseName(profile);
  if (
    !record?.handle ||
    renamed ||
    !supportsFileSystemAccess() ||
    (record.encrypted && !passphrase)
  ) {
    openSaveDialog();
    return;
  }
  const ui = useFileUi.getState();
  ui.setBusy(true);
  try {
    const current = useSession.getState().profile ?? profile;
    const blob = await encodeFile(current, await assetsForFile(current.id), {
      passphrase: record.encrypted ? passphrase : undefined,
    });
    await writeToHandle(record.handle, blob);
    await recordSaved(current, record.name, record.encrypted, record.handle);
  } catch {
    // Moved, deleted, or permission withdrawn: let the user pick again.
    openSaveDialog();
  } finally {
    ui.setBusy(false);
  }
}

export type SaveMethod = 'picker' | 'share' | 'download';

/** Save As, from the Save dialog. Resolves to true when the file was written or shared. */
export async function saveAs(options: {
  name: string;
  passphrase?: string;
  method: SaveMethod;
}): Promise<boolean> {
  if (!useSession.getState().profile) return false;
  let name = options.name;
  let handle: FileSystemFileHandle | undefined;
  // Pick the location first (while the click still counts as a user gesture): the final name is
  // only known once the user has chosen it.
  if (options.method === 'picker') {
    const picked = await pickSaveLocation(options.name);
    if (!picked) return false;
    handle = picked;
    name = picked.name;
  }
  // The document name is the file name: saving under a new name renames the document.
  nameAfterFile(name);

  const session = useSession.getState();
  await session.flush();
  const profile = useSession.getState().profile!;
  const blob = await encodeFile(profile, await assetsForFile(profile.id), {
    passphrase: options.passphrase,
  });
  const encrypted = !!options.passphrase;

  if (handle) {
    await writeToHandle(handle, blob);
  } else if (options.method === 'share') {
    if (!(await shareFile(asDownloadFile(blob, name)))) return false;
  } else {
    downloadFile(asDownloadFile(blob, name));
  }

  if (encrypted) passphrases.set(profile.id, options.passphrase!);
  else passphrases.delete(profile.id);
  await recordSaved(profile, name, encrypted, handle);
  return true;
}

/** True when the document is already named after this file. */
function isNamedAfter(profile: Profile, fileBase: string): boolean {
  return !!profile.meta.label.trim() && fileBaseName(profile) === fileBase;
}

/**
 * Name the active document after the file it was saved to. From then on the document name and the
 * file name are the same, so renaming one renames the other.
 */
function nameAfterFile(fileName: string): void {
  const session = useSession.getState();
  const profile = session.profile;
  const base = stripExtension(fileName).trim();
  if (profile && base && !isNamedAfter(profile, base)) session.setLabel(base);
}

// ── Open ─────────────────────────────────────────────────────────────────────

export async function openFromPicker(): Promise<void> {
  let picked;
  try {
    picked = await pickFileToOpen();
  } catch {
    showFileProblem('not-govtrabaho');
    return;
  }
  if (picked) await openBlob(picked.file, picked.file.name, picked.handle);
}

/** Open a `.govtrabaho` file from the picker or drag-and-drop. */
export async function openBlob(
  file: Blob,
  name: string,
  handle?: FileSystemFileHandle,
): Promise<void> {
  const ui = useFileUi.getState();
  ui.setBusy(true);
  try {
    let lastPassphrase: string | null = null;
    let decoded: DecodedFile;
    try {
      decoded = await decodeFile(file, async (attempt) => {
        ui.setBusy(false);
        lastPassphrase = await askPassphrase(name, attempt);
        ui.setBusy(true);
        return lastPassphrase;
      });
    } catch (e) {
      if (e instanceof FileError) {
        if (e.code !== 'cancelled') showFileProblem(e.code);
      } else {
        showFileProblem('not-govtrabaho');
      }
      return;
    }

    await useSession.getState().flush();
    const incoming = decoded.profile;
    const local = await getProfile(incoming.id);

    let choice: 'file' | 'browser' | 'copy' = 'file';
    if (
      local &&
      canonicalJson(local) !== canonicalJson(incoming) &&
      local.meta.updatedAt > incoming.meta.updatedAt
    ) {
      ui.setBusy(false);
      const answer = await askConflict(name, local.meta.updatedAt, incoming.meta.updatedAt);
      if (!answer) return;
      choice = answer;
      ui.setBusy(true);
    }

    // The document takes the file's name (kept as a name, not as an edit: updatedAt stays).
    const fileBase = stripExtension(name).trim();
    if (fileBase && !isNamedAfter(incoming, fileBase)) incoming.meta.label = fileBase;

    const fileState: FileState = {
      name,
      profileUpdatedAt: incoming.meta.updatedAt,
      encrypted: decoded.encrypted,
      hasHandle: !!handle,
    };
    const fileRecord = {
      profileId: incoming.id,
      name,
      profileUpdatedAt: incoming.meta.updatedAt,
      savedAt: decoded.savedAt,
      encrypted: decoded.encrypted,
      ...(handle ? { handle } : {}),
    };
    const blobs = assetsToBlobs(decoded.assets);
    let openedId = incoming.id;

    if (choice === 'file') {
      await saveProfile(incoming);
      await replaceAssets(incoming.id, blobs);
      await putFileRecord(fileRecord);
      if (decoded.encrypted && lastPassphrase) passphrases.set(incoming.id, lastPassphrase);
      useSession.getState().load(incoming, fileState);
    } else if (choice === 'browser' && local) {
      // Keep this browser's newer version, linked to the file (so it shows as "not saved to the file").
      await putFileRecord(fileRecord);
      if (decoded.encrypted && lastPassphrase) passphrases.set(incoming.id, lastPassphrase);
      useSession.getState().load(local, fileState);
    } else {
      const now = new Date().toISOString();
      const copy = structuredClone(incoming);
      copy.id = newId();
      copy.meta.label = `${profileDisplayName(incoming)} (copy)`;
      copy.meta.createdAt = now;
      copy.meta.updatedAt = now;
      await saveProfile(copy);
      await replaceAssets(copy.id, blobs);
      useSession.getState().load(copy, null);
      openedId = copy.id;
    }
    await router.navigate({
      to: '/pds/d/$docId/$step',
      params: { docId: openedId, step: 'personal' },
    });
  } finally {
    useFileUi.getState().setBusy(false);
  }
}
