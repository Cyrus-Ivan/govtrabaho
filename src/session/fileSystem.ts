import type { Profile } from '@/model/profile';
import { FILE_EXTENSION, FILE_MIME } from './format';

/**
 * Browser file plumbing with graceful fallbacks (plan FR-7.3):
 *  1. File System Access API (Chrome/Edge desktop): pick a file once, then Save writes back to it.
 *  2. Web Share (phones): share sheet → Drive, Files, Messenger…
 *  3. Download (everything else).
 */

const PICKER_TYPES: FilePickerAcceptType[] = [
  { description: 'GovTrabaho file', accept: { [FILE_MIME]: [FILE_EXTENSION] } },
];

export function supportsFileSystemAccess(): boolean {
  return (
    typeof window !== 'undefined' &&
    'showSaveFilePicker' in window &&
    'showOpenFilePicker' in window
  );
}

export function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

/** iOS cannot filter by custom extensions (files would be greyed out), so it gets no filter. */
function isIOS(): boolean {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

/**
 * The browser built into Facebook, Messenger, Instagram, TikTok or Line, where a link from a chat or
 * post opens. These often ignore downloads without any error.
 */
export function isInAppBrowser(ua: string = navigator.userAgent): boolean {
  return /\bFBA[NV]\b|FB_IAB|Instagram|musical_ly|BytedanceWebview|\bLine\//i.test(ua);
}

export interface PickedFile {
  file: File;
  handle?: FileSystemFileHandle;
}

export async function pickFileToOpen(): Promise<PickedFile | null> {
  if (supportsFileSystemAccess()) {
    try {
      const [handle] = await window.showOpenFilePicker({ types: PICKER_TYPES, multiple: false });
      if (!handle) return null;
      return { file: await handle.getFile(), handle };
    } catch (e) {
      if (isAbort(e)) return null;
      // Fall through to the classic picker (e.g. blocked in an iframe).
    }
  }
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    if (!isIOS()) input.accept = `${FILE_EXTENSION},.json,application/json`;
    input.style.display = 'none';
    input.dataset.testid = 'open-file-input';
    const done = (value: PickedFile | null) => {
      input.remove();
      resolve(value);
    };
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      done(file ? { file } : null);
    });
    input.addEventListener('cancel', () => done(null));
    document.body.appendChild(input);
    input.click();
  });
}

/** Ask where to save (File System Access API). Returns null if the user cancels. */
export async function pickSaveLocation(
  suggestedName: string,
): Promise<FileSystemFileHandle | null> {
  try {
    return await window.showSaveFilePicker({ suggestedName, types: PICKER_TYPES });
  } catch (e) {
    if (isAbort(e)) return null;
    throw e;
  }
}

export async function writeToHandle(handle: FileSystemFileHandle, blob: Blob): Promise<void> {
  const opts = { mode: 'readwrite' } as const;
  if ((await handle.queryPermission(opts)) !== 'granted') {
    if ((await handle.requestPermission(opts)) !== 'granted') {
      throw new DOMException('Permission denied', 'NotAllowedError');
    }
  }
  const writable = await handle.createWritable();
  await writable.write(blob);
  await writable.close();
}

/** Generic binary type keeps phones from renaming `.govtrabaho` to `.json`. */
export function asDownloadFile(blob: Blob, name: string): File {
  return new File([blob], name, { type: 'application/octet-stream' });
}

export function canShareFile(file: File): boolean {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export type ShareResult = 'shared' | 'cancelled' | 'refused';

/**
 * Open the share sheet. Chrome on Android accepts only some file types and says so only here, not
 * in `canShare`, so callers need another way to hand over a refused file.
 */
export async function shareFile(file: File): Promise<ShareResult> {
  try {
    await navigator.share({ files: [file], title: file.name });
    return 'shared';
  } catch (e) {
    return isAbort(e) ? 'cancelled' : 'refused';
  }
}

export function downloadFile(file: File): void {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** "PDS_DELA-CRUZ_Juan.govtrabaho": safe on every OS. */
export function suggestFileName(surname: string, firstName: string): string {
  const clean = (s: string) =>
    s
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .trim()
      .replace(/[^A-Za-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  const parts = ['PDS', clean(surname).toUpperCase(), clean(firstName)].filter(Boolean);
  return `${parts.join('_')}${FILE_EXTENSION}`;
}

export function ensureExtension(name: string): string {
  const trimmed = name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'PDS';
  return trimmed.toLowerCase().endsWith(FILE_EXTENSION) ? trimmed : `${trimmed}${FILE_EXTENSION}`;
}

/** A file name without the `.govtrabaho` extension ("My PDS.govtrabaho" → "My PDS"). */
export function stripExtension(name: string): string {
  return name.toLowerCase().endsWith(FILE_EXTENSION) ? name.slice(0, -FILE_EXTENSION.length) : name;
}

/**
 * File name (without extension) for a document: its name when it has one, so the document name is
 * the file name; otherwise the applicant's name ("PDS_DELA-CRUZ_Juan").
 */
export function fileBaseName(profile: Pick<Profile, 'meta' | 'personal'>): string {
  const label = profile.meta.label
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/[. ]+$/, '');
  if (label) return label;
  return stripExtension(
    suggestFileName(profile.personal.name.surname, profile.personal.name.firstName),
  );
}
