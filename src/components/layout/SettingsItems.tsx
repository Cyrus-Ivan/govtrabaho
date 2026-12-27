import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@/i18n';
import { usePrefs } from '@/stores/prefs';
import { MenuLabel, MenuRadioGroup, MenuRadioItem } from '@/components/ui/Menu';

/** Language choice, in the gear menu (site and documents pages) and the editor's menu (Settings tab). */
export function SettingsItems() {
  const { t } = useTranslation();
  const language = usePrefs((s) => s.language);
  const setPrefs = usePrefs((s) => s.set);
  return (
    <>
      <MenuLabel>{t('settings.language')}</MenuLabel>
      <MenuRadioGroup
        value={language}
        onValueChange={(v) => setPrefs({ language: v as 'en' | 'fil' })}
      >
        {LANGUAGES.map((l) => (
          <MenuRadioItem key={l.code} value={l.code}>
            {l.label}
          </MenuRadioItem>
        ))}
      </MenuRadioGroup>
    </>
  );
}
