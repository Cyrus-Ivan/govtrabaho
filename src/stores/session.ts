import { create } from 'zustand';
import { createEmptyProfile, type Profile } from '@/model/profile';
import type { PdsVersionId } from '@/forms/versions';
import { VERSION_INFO } from '@/forms/versions';
import { loadPrefs, updatePrefs } from '@/lib/prefs';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

interface SessionState {
  status: 'loading' | 'ready';
  profile: Profile | null;
  saveState: SaveState;
  lastSavedAt: string | null;
  /** True when there are changes not yet written to a .govtrabaho file (file saving arrives in Phase 2). */
  fileDirty: boolean;
  init: () => Promise<void>;
  startNew: () => Promise<Profile>;
  update: (recipe: (draft: Profile) => void) => void;
  setPdsVersion: (version: PdsVersionId) => void;
  flush: () => Promise<void>;
  reset: () => void;
}

export const AUTOSAVE_DELAY_MS = 400;

/** Storage (Dexie + Zod) is loaded on demand so it stays out of the first-paint bundle. */
const repo = () => import('@/lib/profiles');

let timer: ReturnType<typeof setTimeout> | null = null;
let persistRequested = false;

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

  return {
    status: 'loading',
    profile: null,
    saveState: 'idle',
    lastSavedAt: null,
    fileDirty: false,

    async init() {
      const { getProfile, listProfiles } = await repo();
      const { lastProfileId } = loadPrefs();
      let profile = lastProfileId ? await getProfile(lastProfileId) : null;
      if (!profile) profile = (await listProfiles())[0] ?? null;
      set({
        status: 'ready',
        profile,
        saveState: profile ? 'saved' : 'idle',
        lastSavedAt: profile?.meta.updatedAt ?? null,
      });
      if (profile) updatePrefs({ lastProfileId: profile.id });
    },

    async startNew() {
      const profile = createEmptyProfile();
      profile.meta.paper = structuredClone(loadPrefs().paper);
      set({ profile, status: 'ready', fileDirty: true });
      updatePrefs({ lastProfileId: profile.id });
      await persist();
      return profile;
    },

    update(recipe) {
      const current = get().profile;
      if (!current) return;
      const draft = structuredClone(current);
      recipe(draft);
      draft.meta.updatedAt = new Date().toISOString();
      set({ profile: draft, fileDirty: true, saveState: 'saving' });
      schedule();
    },

    setPdsVersion(version) {
      get().update((p) => {
        p.meta.pdsVersion = version;
        p.meta.wesVersion = VERSION_INFO[version].wes ?? p.meta.wesVersion;
      });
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
      set({
        status: 'ready',
        profile: null,
        saveState: 'idle',
        lastSavedAt: null,
        fileDirty: false,
      });
    },
  };
});
