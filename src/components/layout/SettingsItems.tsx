import { useTranslation } from 'react-i18next';
import { Languages, Monitor, Moon, Sun } from 'lucide-react';
import { LANGUAGES } from '@/i18n';
import { usePrefs } from '@/stores/prefs';
import {
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from '@/components/ui/Menu';

/** Language and theme submenus, shared by the desktop settings menu and the mobile overflow menu. */
export function SettingsItems() {
  const { t } = useTranslation();
  const language = usePrefs((s) => s.language);
  const theme = usePrefs((s) => s.theme);
  const setPrefs = usePrefs((s) => s.set);
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;

  return (
    <>
      <MenuSub>
        <MenuSubTrigger icon={<Languages />}>{t('settings.language')}</MenuSubTrigger>
        <MenuSubContent>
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
        </MenuSubContent>
      </MenuSub>
      <MenuSub>
        <MenuSubTrigger icon={<ThemeIcon />}>{t('settings.theme')}</MenuSubTrigger>
        <MenuSubContent>
          <MenuRadioGroup
            value={theme}
            onValueChange={(v) => setPrefs({ theme: v as 'system' | 'light' | 'dark' })}
          >
            <MenuRadioItem value="system">{t('settings.themeSystem')}</MenuRadioItem>
            <MenuRadioItem value="light">{t('settings.themeLight')}</MenuRadioItem>
            <MenuRadioItem value="dark">{t('settings.themeDark')}</MenuRadioItem>
          </MenuRadioGroup>
        </MenuSubContent>
      </MenuSub>
    </>
  );
}
