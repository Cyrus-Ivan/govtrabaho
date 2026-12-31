import { router } from '@/app/router';
import { clampLabel, newId, profileDisplayName, type Profile } from '@/model/profile';
import { getFileRecord, getProfile, putFileRecord, storeDocument } from '@/lib/profiles';
import {
  askConflict,
  askPassphrase,
  saveNudgeTip,
  showFileProblem,
  useFileUi,
} from '@/stores/fileUi';
import { usePrefs } from '@/stores/prefs';
import { isFileDirty, useSession, type FileState } from '@/stores/session';
import { canonicalJson } from './checksum';
import { decodeFile, encodeFile, FileError, type DecodedFile } from './codec';
import { assetsForFile, assetsToBlobs } from './assets';
import { deliverFile } from './deliver';
import {
  asDownloadFile,
  downloadFile,
  fileBaseName,
  isInAppBrowser,
  isIOS,
  pickFileToOpen,
  pickSaveLocation,
  shareFile,
  stripExtension,
  writeToHandle,
} from './fileSystem';

// ── Save ─────────────────────────────────────────────────────────────────────

async function recordSaved(profile: Profile, name: string, encrypted: boolean): Promise<void> {
  const file: FileState = { name, profileUpdatedAt: profile.meta.updatedAt, encrypted };
  await putFileRecord({
    profileId: profile.id,
    name,
    profileUpdatedAt: profile.meta.updatedAt,
    savedAt: new Date().toISOString(),
    encrypted,
  });
  useSession.getState().markFileSaved(file);
  const tip = saveNudgeTip(profile.id);
  const prefs = usePrefs.getState();
  if (prefs.dismissedTips.includes(tip)) {
    prefs.set({ dismissedTips: prefs.dismissedTips.filter((t) => t !== tip) });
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
  // only known once the user has chosen it. Every save writes a new file; nothing is overwritten
  // in place, because the copy in this browser is the working copy.
  if (options.method === 'picker') {
    const picked = await pickSaveLocation(options.name);
    if (!picked) return false;
    handle = picked;
    name = picked.name;
  }
  await useSession.getState().flush();
  const profile = namedAfterFile(useSession.getState().profile!, name);
  const blob = await encodeFile(profile, await assetsForFile(profile.id), {
    passphrase: options.passphrase,
  });
  const encrypted = !!options.passphrase;

  if (handle) {
    await writeToHandle(handle, blob);
  } else if (isIOS()) {
    if (!(await deliverFile(asDownloadFile(blob, name)))) return false;
  } else if (options.method === 'share') {
    const file = asDownloadFile(blob, name);
    const shared = await shareFile(file);
    if (shared === 'cancelled') return false;
    // Some phones offer sharing but refuse this file type.
    if (shared === 'refused') downloadFile(file);
  } else {
    downloadFile(asDownloadFile(blob, name));
  }

  // Only now, so a cancelled or failed save does not rename the document.
  useSession.getState().setLabel(profile.meta.label, profile.meta.updatedAt);
  // A download started in an in-app browser may never arrive, so the document stays "not in a file".
  if (options.method !== 'picker' && isInAppBrowser()) return true;
  await recordSaved(profile, name, encrypted);
  return true;
}

/** True when the document is already named after this file. */
function isNamedAfter(profile: Profile, fileBase: string): boolean {
  return !!profile.meta.label.trim() && fileBaseName(profile) === fileBase;
}

/**
 * The document as it goes into the file: named after it. From then on the document name and the
 * file name are the same, so renaming one renames the other.
 */
function namedAfterFile(profile: Profile, fileName: string): Profile {
  const label = clampLabel(stripExtension(fileName));
  if (!label || isNamedAfter(profile, label)) return profile;
  return { ...profile, meta: { ...profile.meta, label, updatedAt: new Date().toISOString() } };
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
  if (picked) await openBlob(picked.file, picked.file.name);
}

/** Open a `.govtrabaho` file from the picker or drag-and-drop. */
export async function openBlob(file: Blob, name: string): Promise<void> {
  const ui = useFileUi.getState();
  ui.setBusy(true);
  try {
    let decoded: DecodedFile;
    try {
      decoded = await decodeFile(file, async (attempt) => {
        ui.setBusy(false);
        const passphrase = await askPassphrase(name, attempt);
        ui.setBusy(true);
        return passphrase;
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
      // Edits here that are in no file would be lost, even when the file is the newer one.
      (local.meta.updatedAt > incoming.meta.updatedAt ||
        isFileDirty(local, await getFileRecord(local.id)))
    ) {
      ui.setBusy(false);
      const answer = await askConflict(name, local.meta.updatedAt, incoming.meta.updatedAt);
      if (!answer) return;
      choice = answer;
      ui.setBusy(true);
    }

    // The document takes the file's name (kept as a name, not as an edit: updatedAt stays).
    const fileBase = clampLabel(stripExtension(name));
    if (fileBase && !isNamedAfter(incoming, fileBase)) incoming.meta.label = fileBase;

    const fileState: FileState = {
      name,
      profileUpdatedAt: incoming.meta.updatedAt,
      encrypted: decoded.encrypted,
    };
    const fileRecord = {
      profileId: incoming.id,
      name,
      profileUpdatedAt: incoming.meta.updatedAt,
      savedAt: decoded.savedAt,
      encrypted: decoded.encrypted,
    };
    const blobs = assetsToBlobs(decoded.assets);
    let openedId = incoming.id;

    if (choice === 'file') {
      await storeDocument(incoming, blobs, fileRecord);
      useSession.getState().load(incoming, fileState);
    } else if (choice === 'browser' && local) {
      // Keep this browser's version, linked to the file (so it shows as "not saved to the file").
      await putFileRecord(fileRecord);
      useSession.getState().load(local, fileState);
    } else {
      const now = new Date().toISOString();
      const copy = structuredClone(incoming);
      copy.id = newId();
      copy.meta.label = clampLabel(`${profileDisplayName(incoming)} (copy)`);
      copy.meta.createdAt = now;
      copy.meta.updatedAt = now;
      await storeDocument(copy, blobs, null);
      useSession.getState().load(copy, null);
      openedId = copy.id;
    }
    await router.navigate({
      to: '/pds/d/$docId/$step',
      params: { docId: openedId, step: 'personal' },
    });
  } catch {
    // The file is fine, but this browser could not store it (full or blocked storage).
    showFileProblem('storage-failed');
  } finally {
    useFileUi.getState().setBusy(false);
  }
}
