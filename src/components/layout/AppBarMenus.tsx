import { useTranslation } from 'react-i18next';
import { Menu as MenuIcon, MoreVertical, Settings2 } from 'lucide-react';
import {
  MenuContent,
  MenuLabel,
  MenuLinkItem,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/Menu';
import { FileMenuItems } from './FileMenuItems';
import { SettingsItems } from './SettingsItems';
import { appBarIconButton, docMenuTrigger } from './appBarStyles';
import { SectionLink } from './SectionLink';
import { SITE_SECTIONS } from './siteSections';

/**
 * Interactive header menus. Loaded after first paint (see the headers) so the dropdown library
 * stays out of the initial bundle.
 */

/** Editor: the "File" text menu under the document title. */
export function FileMenu() {
  const { t } = useTranslation();
  return (
    <MenuRoot>
      <MenuTrigger className={docMenuTrigger}>{t('file.menu')}</MenuTrigger>
      <MenuContent align="start">
        <FileMenuItems />
      </MenuContent>
    </MenuRoot>
  );
}

/** Editor: the "Settings" text menu under the document title. */
export function SettingsTextMenu() {
  const { t } = useTranslation();
  return (
    <MenuRoot>
      <MenuTrigger className={docMenuTrigger}>{t('settings.menu')}</MenuTrigger>
      <MenuContent align="start">
        <SettingsItems />
      </MenuContent>
    </MenuRoot>
  );
}

/** Site and documents pages: a gear button with language and theme. */
export function SettingsIconMenu() {
  const { t } = useTranslation();
  return (
    <MenuRoot>
      <MenuTrigger className={appBarIconButton} aria-label={t('settings.menu')}>
        <Settings2 className="size-5" aria-hidden />
      </MenuTrigger>
      <MenuContent align="end">
        <SettingsItems />
      </MenuContent>
    </MenuRoot>
  );
}

/** Editor on phones: File and Settings in one overflow menu. */
export function EditorOverflowMenu() {
  const { t } = useTranslation();
  return (
    <MenuRoot>
      <MenuTrigger className={appBarIconButton} aria-label={t('nav.menu')}>
        <MoreVertical className="size-5" aria-hidden />
      </MenuTrigger>
      <MenuContent align="end">
        <MenuLabel>{t('file.menu')}</MenuLabel>
        <FileMenuItems />
        <MenuSeparator />
        <MenuLabel>{t('settings.menu')}</MenuLabel>
        <SettingsItems />
      </MenuContent>
    </MenuRoot>
  );
}

/** Site pages on phones and tablets: the landing page sections. */
export function SiteNavMenu() {
  const { t } = useTranslation();
  return (
    <MenuRoot>
      <MenuTrigger className={appBarIconButton} aria-label={t('nav.menu')}>
        <MenuIcon className="size-5" aria-hidden />
      </MenuTrigger>
      <MenuContent align="end">
        {SITE_SECTIONS.map((s) => (
          <MenuLinkItem key={s.id}>
            <SectionLink section={s.id}>{t(s.label)}</SectionLink>
          </MenuLinkItem>
        ))}
      </MenuContent>
    </MenuRoot>
  );
}
