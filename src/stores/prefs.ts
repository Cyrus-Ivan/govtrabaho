import { create } from 'zustand';
import { loadPrefs, savePrefs, type Prefs } from '@/lib/prefs';
import { showLanguage } from '@/i18n';

interface PrefsState extends Prefs {
  set: (patch: Partial<Prefs>) => void;
}

export const usePrefs = create<PrefsState>((set) => ({
  ...loadPrefs(),
  set(patch) {
    set(patch);
    // Merge into what is stored: the session writes lastProfileId directly, so ours may be stale.
    savePrefs({ ...loadPrefs(), ...patch });
    if (patch.language) void showLanguage(patch.language);
  },
}));
