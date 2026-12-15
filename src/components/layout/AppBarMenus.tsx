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
import { VersionItems } from '@/features/wizard/VersionMenu';
import { useSession } from '@/stores/session';
import { VERSION_INFO } from '@/forms/versions';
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

/** Editor: the "Version" text menu (PDS form version), between File and Settings. */
export function VersionTextMenu() {
  const { t } = useTranslation();
  const version = useSession((s) => s.profile?.meta.pdsVersion);
  return (
    <MenuRoot>
      <MenuTrigger
        className={docMenuTrigger}
        aria-label={
          version ? `${t('version.menu')}: ${VERSION_INFO[version].title}` : t('version.menu')
        }
      >
        {t('version.menu')}
      </MenuTrigger>
      <MenuContent align="start" className="w-72">
        <VersionItems />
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

/** Editor on phones: File, Version and Settings in one overflow menu. */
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
        <MenuLabel>{t('version.menu')}</MenuLabel>
        <VersionItems showLabel={false} />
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
