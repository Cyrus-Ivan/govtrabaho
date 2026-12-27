import { useTranslation } from 'react-i18next';
import { Languages, Monitor, Moon, Sun } from 'lucide-react';
import { LANGUAGES } from '@/i18n';
import { usePrefs } from '@/stores/prefs';
import {
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from '@/components/ui/Menu';

/**
 * Language and theme choices. As submenus in the gear menu (site and documents pages), or inline
 * in the editor's menu (Settings tab).
 */
export function SettingsItems({ variant = 'submenus' }: { variant?: 'submenus' | 'inline' }) {
  const { t } = useTranslation();
  const language = usePrefs((s) => s.language);
  const theme = usePrefs((s) => s.theme);
  const setPrefs = usePrefs((s) => s.set);
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;

  const languages = (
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
  );
  const themes = (
    <MenuRadioGroup
      value={theme}
      onValueChange={(v) => setPrefs({ theme: v as 'system' | 'light' | 'dark' })}
    >
      <MenuRadioItem value="system">{t('settings.themeSystem')}</MenuRadioItem>
      <MenuRadioItem value="light">{t('settings.themeLight')}</MenuRadioItem>
      <MenuRadioItem value="dark">{t('settings.themeDark')}</MenuRadioItem>
    </MenuRadioGroup>
  );

  if (variant === 'inline')
    return (
      <>
        <MenuLabel>{t('settings.language')}</MenuLabel>
        {languages}
        <MenuLabel>{t('settings.theme')}</MenuLabel>
        {themes}
      </>
    );

  return (
    <>
      <MenuSub>
        <MenuSubTrigger icon={<Languages />}>{t('settings.language')}</MenuSubTrigger>
        <MenuSubContent>{languages}</MenuSubContent>
      </MenuSub>
      <MenuSub>
        <MenuSubTrigger icon={<ThemeIcon />}>{t('settings.theme')}</MenuSubTrigger>
        <MenuSubContent>{themes}</MenuSubContent>
      </MenuSub>
    </>
  );
}
