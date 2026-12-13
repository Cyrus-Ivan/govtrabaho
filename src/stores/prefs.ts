import { create } from 'zustand';
import { loadPrefs, savePrefs, type Prefs } from '@/lib/prefs';
import { applyTheme } from '@/lib/theme';
import i18n from '@/i18n';

interface PrefsState extends Prefs {
  set: (patch: Partial<Prefs>) => void;
}

export const usePrefs = create<PrefsState>((set, get) => ({
  ...loadPrefs(),
  set(patch) {
    set(patch);
    const { language, theme, lastProfileId, paper, dismissedTips } = get();
    savePrefs({ language, theme, lastProfileId, paper, dismissedTips });
    if (patch.theme) applyTheme(patch.theme);
    if (patch.language) void i18n.changeLanguage(patch.language);
  },
}));
