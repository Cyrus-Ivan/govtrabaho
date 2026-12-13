import { router } from '@/app/router';
import { newId, profileDisplayName, type Profile } from '@/model/profile';
import {
  getAssets,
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
import { base64ToBytes } from './crypto';
import { ASSET_TYPES, type AssetType, type FileAsset } from './format';
import {
  asDownloadFile,
  downloadFile,
  pickFileToOpen,
  pickSaveLocation,
  shareFile,
  supportsFileSystemAccess,
  writeToHandle,
} from './fileSystem';

/** Passphrases live in memory only (per tab), so Save can re-encrypt without asking again. */
const passphrases = new Map<string, string>();

// ── Assets: IndexedDB Blobs ⇄ data URLs in the file ──────────────────────────

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function assetsForFile(profileId: string): Promise<Record<string, FileAsset>> {
  const blobs = await getAssets(profileId);
  const out: Record<string, FileAsset> = {};
  for (const [id, blob] of Object.entries(blobs)) {
    if (!(ASSET_TYPES as readonly string[]).includes(blob.type)) continue;
    out[id] = { type: blob.type as AssetType, data: await blobToDataUrl(blob) };
  }
  return out;
}

/** Decoded without fetch(), which the Content-Security-Policy blocks for data: URLs. */
function assetsToBlobs(assets: Record<string, FileAsset>): Record<string, Blob> {
  return Object.fromEntries(
    Object.entries(assets).map(([id, a]) => [
      id,
      new Blob([base64ToBytes(a.data.slice(a.data.indexOf(',') + 1))], { type: a.type }),
    ]),
  );
}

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
  if (!record?.handle || !supportsFileSystemAccess() || (record.encrypted && !passphrase)) {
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
  const session = useSession.getState();
  if (!session.profile) return false;
  await session.flush();
  const profile = useSession.getState().profile!;
  const blob = await encodeFile(profile, await assetsForFile(profile.id), {
    passphrase: options.passphrase,
  });
  const encrypted = !!options.passphrase;

  let name = options.name;
  let handle: FileSystemFileHandle | undefined;
  if (options.method === 'picker') {
    const picked = await pickSaveLocation(options.name);
    if (!picked) return false;
    await writeToHandle(picked, blob);
    handle = picked;
    name = picked.name;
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

    let choice: 'file' | 'device' | 'copy' = 'file';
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

    if (choice === 'file') {
      await saveProfile(incoming);
      await replaceAssets(incoming.id, blobs);
      await putFileRecord(fileRecord);
      if (decoded.encrypted && lastPassphrase) passphrases.set(incoming.id, lastPassphrase);
      useSession.getState().load(incoming, fileState);
    } else if (choice === 'device' && local) {
      // Keep this device's newer version, linked to the file (so it shows as "not saved to the file").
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
    }
    await router.navigate({ to: '/pds/$step', params: { step: 'personal' } });
  } finally {
    useFileUi.getState().setBusy(false);
  }
}
