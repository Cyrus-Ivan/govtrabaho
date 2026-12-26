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
  | { kind: 'error'; problem: FileProblem };

interface FileUiState {
  dialog: FileDialog | null;
  busy: boolean;
  dragging: boolean;
  show: (dialog: FileDialog) => void;
  close: () => void;
  setBusy: (busy: boolean) => void;
  setDragging: (dragging: boolean) => void;
}

/** UI state for Open/Save dialogs. Kept tiny: the dialogs themselves are lazy-loaded. */
export const useFileUi = create<FileUiState>((set, get) => ({
  dialog: null,
  busy: false,
  dragging: false,
  show: (dialog) => set({ dialog }),
  close: () => {
    const d = get().dialog;
    set({ dialog: null });
    // Closing a question without answering counts as "cancel".
    if (d?.kind === 'passphrase') d.resolve(null);
    if (d?.kind === 'conflict') d.resolve(null);
  },
  setBusy: (busy) => set({ busy }),
  setDragging: (dragging) => set({ dragging }),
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
  void import('@/session/actions').then((a) => a.openFromPicker());
}

export function requestOpenFile(file: File): void {
  void import('@/session/actions').then((a) => a.openBlob(file, file.name));
}
