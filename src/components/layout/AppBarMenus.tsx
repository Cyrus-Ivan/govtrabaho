import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Menu as MenuIcon, MoreVertical, Settings2 } from 'lucide-react';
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
import { VersionMenu } from './VersionMenu';
import { appBarIconButton, fileMenuTrigger } from './appBarStyles';
import { SectionLink } from './SectionLink';
import { SITE_SECTIONS } from './siteSections';

/**
 * Interactive app-bar menus. Loaded right after first paint (see AppBar) so the dropdown library
 * stays out of the initial bundle.
 */
export function FileMenu() {
  const { t } = useTranslation();
  return (
    <MenuRoot>
      <MenuTrigger className={fileMenuTrigger}>
        {t('file.menu')}
        <ChevronDown className="text-support size-4" aria-hidden />
      </MenuTrigger>
      <MenuContent align="start">
        <FileMenuItems />
      </MenuContent>
    </MenuRoot>
  );
}

export function ActionMenus() {
  const { t } = useTranslation();
  return (
    <>
      <VersionMenu />
      <div className="hidden md:block">
        <MenuRoot>
          <MenuTrigger
            className={appBarIconButton}
            aria-label={`${t('settings.language')} / ${t('settings.theme')}`}
          >
            <Settings2 className="size-5" aria-hidden />
          </MenuTrigger>
          <MenuContent align="end">
            <SettingsItems />
          </MenuContent>
        </MenuRoot>
      </div>
      <div className="md:hidden">
        <MenuRoot>
          <MenuTrigger className={appBarIconButton} aria-label={t('nav.menu')}>
            <MoreVertical className="size-5" aria-hidden />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuLabel>{t('file.menu')}</MenuLabel>
            <FileMenuItems />
            <MenuSeparator />
            <SettingsItems />
            <MenuSeparator />
            <MenuLinkItem>
              <Link to="/privacy">{t('nav.privacy')}</Link>
            </MenuLinkItem>
            <MenuLinkItem>
              <Link to="/about">{t('nav.about')}</Link>
            </MenuLinkItem>
          </MenuContent>
        </MenuRoot>
      </div>
    </>
  );
}

/** Site pages: a gear button with language and theme. */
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
