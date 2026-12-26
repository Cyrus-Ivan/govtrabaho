import { create } from 'zustand';
import { clampLabel, createEmptyProfile, type Profile } from '@/model/profile';
import type { PaperSize } from '@/model/paper';
import type { PdsVersionId } from '@/forms/versions';
import { VERSION_INFO } from '@/forms/versions';
import { loadPrefs, updatePrefs } from '@/lib/prefs';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** The `.govtrabaho` file the active profile was last saved to or opened from. */
export interface FileState {
  name: string;
  /** profile.meta.updatedAt when the file was last written or opened. */
  profileUpdatedAt: string;
  encrypted: boolean;
}

interface SessionState {
  status: 'loading' | 'ready';
  profile: Profile | null;
  saveState: SaveState;
  lastSavedAt: string | null;
  file: FileState | null;
  /** True when the profile has changes not yet written to a .govtrabaho file. */
  fileDirty: boolean;
  /** When the profile first had unsaved file changes (drives the gentle save reminder). */
  dirtySince: number | null;
  init: () => Promise<void>;
  /** Create, store and activate an empty document (Revised 2026 unless a version is given). */
  startNew: (version?: PdsVersionId) => Promise<Profile>;
  /** Make a stored profile the active one. */
  load: (profile: Profile, file: FileState | null) => void;
  switchProfile: (id: string) => Promise<boolean>;
  /** `updatedAt` is only for a change that was already written elsewhere with that time. */
  update: (recipe: (draft: Profile) => void, updatedAt?: string) => void;
  setPdsVersion: (version: PdsVersionId) => void;
  /** Paper size the document prints and exports on. Also the default for new documents. */
  setPaperSize: (size: PaperSize) => void;
  /** Rename the active document (empty means: named after the applicant). */
  setLabel: (label: string, updatedAt?: string) => void;
  markFileSaved: (file: FileState) => void;
  flush: () => Promise<void>;
  reset: () => void;
}

export const AUTOSAVE_DELAY_MS = 400;

/** Storage (Dexie + Zod) is loaded on demand so it stays out of the first-paint bundle. */
const repo = () => import('@/lib/profiles');

let timer: ReturnType<typeof setTimeout> | null = null;
let persistRequested = false;
/** Bumped whenever the active document changes, so an older, slower switch cannot win. */
let activation = 0;

/**
 * Whether the document has changes that are not in its file. Any difference counts, not only a later
 * time: the file may come from a device whose clock is ahead.
 */
export function isFileDirty(
  profile: Profile,
  file: Pick<FileState, 'profileUpdatedAt'> | null,
): boolean {
  return !file || profile.meta.updatedAt !== file.profileUpdatedAt;
}

async function readFileState(profileId: string): Promise<FileState | null> {
  const { getFileRecord } = await repo();
  const row = await getFileRecord(profileId);
  if (!row) return null;
  return {
    name: row.name,
    profileUpdatedAt: row.profileUpdatedAt,
    encrypted: row.encrypted,
  };
}

export const useSession = create<SessionState>((set, get) => {
  async function persist(): Promise<void> {
    const { profile } = get();
    if (!profile) return;
    set({ saveState: 'saving' });
    try {
      const { saveProfile, requestPersistentStorage } = await repo();
      await saveProfile(profile);
      set({ saveState: 'saved', lastSavedAt: profile.meta.updatedAt });
      if (!persistRequested) {
        persistRequested = true;
        void requestPersistentStorage();
      }
    } catch {
      set({ saveState: 'error' });
    }
  }

  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      void persist();
    }, AUTOSAVE_DELAY_MS);
  }

  function activate(profile: Profile, file: FileState | null) {
    const dirty = isFileDirty(profile, file);
    set({
      status: 'ready',
      profile,
      file,
      fileDirty: dirty,
      dirtySince: dirty ? Date.now() : null,
      saveState: 'saved',
      lastSavedAt: profile.meta.updatedAt,
    });
    updatePrefs({ lastProfileId: profile.id });
  }

  return {
    status: 'loading',
    profile: null,
    saveState: 'idle',
    lastSavedAt: null,
    file: null,
    fileDirty: false,
    dirtySince: null,

    async init() {
      const ticket = activation;
      const { getProfile, listProfiles } = await repo();
      const { lastProfileId } = loadPrefs();
      let profile = lastProfileId ? await getProfile(lastProfileId) : null;
      if (!profile) profile = (await listProfiles())[0] ?? null;
      const file = profile ? await readFileState(profile.id) : null;
      // A document was created or opened while this was loading; keep that one.
      if (ticket !== activation) return;
      if (!profile) {
        set({ status: 'ready', profile: null, saveState: 'idle', lastSavedAt: null });
        return;
      }
      activate(profile, file);
    },

    async startNew(version) {
      await get().flush();
      activation++;
      const profile = createEmptyProfile();
      profile.meta.paper = structuredClone(loadPrefs().paper);
      if (version) {
        profile.meta.pdsVersion = version;
        profile.meta.wesVersion = VERSION_INFO[version].wes ?? profile.meta.wesVersion;
      }
      set({ profile, status: 'ready', file: null, fileDirty: true, dirtySince: Date.now() });
      updatePrefs({ lastProfileId: profile.id });
      await persist();
      return profile;
    },

    load(profile, file) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      activation++;
      activate(profile, file);
    },

    async switchProfile(id) {
      const ticket = ++activation;
      await get().flush();
      const { getProfile } = await repo();
      const profile = await getProfile(id);
      if (!profile) return false;
      const file = await readFileState(id);
      // Another document was activated meanwhile; leave it alone.
      if (ticket !== activation) return true;
      activate(profile, file);
      return true;
    },

    update(recipe, updatedAt = new Date().toISOString()) {
      const current = get().profile;
      if (!current) return;
      const draft = structuredClone(current);
      recipe(draft);
      draft.meta.updatedAt = updatedAt;
      set((s) => ({
        profile: draft,
        fileDirty: true,
        dirtySince: s.dirtySince ?? Date.now(),
        saveState: 'saving',
      }));
      schedule();
    },

    setPdsVersion(version) {
      get().update((p) => {
        p.meta.pdsVersion = version;
        p.meta.wesVersion = VERSION_INFO[version].wes ?? p.meta.wesVersion;
      });
    },

    setPaperSize(size) {
      get().update((p) => {
        p.meta.paper.size = structuredClone(size);
      });
      const prefs = loadPrefs();
      updatePrefs({ paper: { ...prefs.paper, size: structuredClone(size) } });
    },

    setLabel(label, updatedAt) {
      const next = clampLabel(label);
      if (next === get().profile?.meta.label) return;
      get().update((p) => {
        p.meta.label = next;
      }, updatedAt);
    },

    markFileSaved(file) {
      const { profile } = get();
      const dirty = profile ? isFileDirty(profile, file) : false;
      set({ file, fileDirty: dirty, dirtySince: dirty ? get().dirtySince : null });
    },

    async flush() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
        await persist();
      }
    },

    reset() {
      if (timer) clearTimeout(timer);
      timer = null;
      activation++;
      set({
        status: 'ready',
        profile: null,
        saveState: 'idle',
        lastSavedAt: null,
        file: null,
        fileDirty: false,
        dirtySince: null,
      });
    },
  };
});
