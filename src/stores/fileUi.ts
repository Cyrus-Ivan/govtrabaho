import { create } from 'zustand';
import type { FileErrorCode } from '@/session/codec';
import { useSession } from './session';

/** Preference key recording that the save reminder was dismissed for a profile. */
export const saveNudgeTip = (profileId: string) => `save-nudge:${profileId}`;

export type ConflictChoice = 'file' | 'browser' | 'copy';
export type FileProblem = FileErrorCode | 'save-failed' | 'storage-failed';

export type FileDialog =
  | { kind: 'new' }
  | { kind: 'save' }
  | { kind: 'passphrase'; fileName: string; attempt: number; resolve: (v: string | null) => void }
  | {
      kind: 'conflict';
      fileName: string;
      browserUpdatedAt: string;
      fileUpdatedAt: string;
      resolve: (c: ConflictChoice | null) => void;
    }
  /** A finished file waiting for a tap (iPhones and iPads). `url` is its object URL. */
  | { kind: 'ready'; file: File; url: string; resolve: (delivered: boolean) => void }
  | { kind: 'error'; problem: FileProblem };

interface FileUiState {
  dialog: FileDialog | null;
  busy: boolean;
  dragging: boolean;
  show: (dialog: FileDialog) => void;
  close: () => void;
  setBusy: (busy: boolean) => void;
  setDragging: (dragging: boolean) => void;
  /** A page that takes opened and dropped files itself, instead of the editor opening the first. */
  takeFiles: ((files: File[]) => void) | null;
  setTakeFiles: (takeFiles: FileUiState['takeFiles']) => void;
}

/** Leaving a question without answering counts as "cancel". */
function cancel(d: FileDialog | null) {
  if (d?.kind === 'passphrase' || d?.kind === 'conflict') d.resolve(null);
  if (d?.kind === 'ready') d.resolve(false);
}

/** UI state for Open/Save dialogs. Kept tiny: the dialogs themselves are lazy-loaded. */
export const useFileUi = create<FileUiState>((set, get) => ({
  dialog: null,
  busy: false,
  dragging: false,
  show: (dialog) => {
    // First, because answering a question also closes its dialog.
    cancel(get().dialog);
    set({ dialog });
  },
  close: () => {
    const d = get().dialog;
    set({ dialog: null });
    cancel(d);
  },
  setBusy: (busy) => set({ busy }),
  setDragging: (dragging) => set({ dragging }),
  takeFiles: null,
  setTakeFiles: (takeFiles) => set({ takeFiles }),
}));

export function askPassphrase(fileName: string, attempt: number): Promise<string | null> {
  return new Promise((resolve) =>
    useFileUi.getState().show({
      kind: 'passphrase',
      fileName,
      attempt,
      resolve: (v) => {
        useFileUi.setState({ dialog: null });
        resolve(v);
      },
    }),
  );
}

export function askConflict(
  fileName: string,
  browserUpdatedAt: string,
  fileUpdatedAt: string,
): Promise<ConflictChoice | null> {
  return new Promise((resolve) =>
    useFileUi.getState().show({
      kind: 'conflict',
      fileName,
      browserUpdatedAt,
      fileUpdatedAt,
      resolve: (c) => {
        useFileUi.setState({ dialog: null });
        resolve(c);
      },
    }),
  );
}

/** Offer a finished file to share or download. Resolves to whether the user took it. */
export function askDelivery(file: File, url: string): Promise<boolean> {
  return new Promise((resolve) =>
    useFileUi.getState().show({
      kind: 'ready',
      file,
      url,
      resolve: (delivered) => {
        useFileUi.setState({ dialog: null });
        resolve(delivered);
      },
    }),
  );
}

export function showFileProblem(problem: FileProblem): void {
  useFileUi.getState().show({ kind: 'error', problem });
}

/**
 * Open the Save dialog. Saving always writes a new .govtrabaho file: the copy in this browser is
 * the working copy, and files are backups (or a way to move to another device).
 */
export function requestSave(): void {
  if (useSession.getState().profile) useFileUi.getState().show({ kind: 'save' });
}

/** Ask which form version to start a new document in. */
export function requestNew(): void {
  useFileUi.getState().show({ kind: 'new' });
}

export function requestOpen(): void {
  const { takeFiles } = useFileUi.getState();
  if (takeFiles) {
    void import('@/session/fileSystem')
      .then((f) => f.pickFilesToOpen())
      .then((files) => files.length > 0 && takeFiles(files));
    return;
  }
  void import('@/session/actions').then((a) => a.openFromPicker());
}

export function requestOpenFile(file: File): void {
  void import('@/session/actions').then((a) => a.openBlob(file, file.name));
}
