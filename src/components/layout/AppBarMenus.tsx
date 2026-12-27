import { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useTranslation } from 'react-i18next';
import { Menu as MenuIcon, Settings2 } from 'lucide-react';
import { MenuContent, MenuLinkItem, MenuRoot, MenuTrigger } from '@/components/ui/Menu';
import { VersionItems } from '@/features/wizard/VersionMenu';
import { useHeaderMenu } from '@/lib/earlyTap';
import { FileMenuItems } from './FileMenuItems';
import { SettingsItems } from './SettingsItems';
import { appBarIconButton } from './appBarStyles';
import { SectionLink } from './SectionLink';
import { SITE_SECTIONS } from './siteSections';

/**
 * Interactive header menus. Loaded after first paint (see the headers) so the dropdown library
 * stays out of the initial bundle.
 */

type EditorTab = 'file' | 'version' | 'settings';
const EDITOR_TABS: Array<{ id: EditorTab; label: 'file.menu' | 'version.menu' | 'settings.menu' }> =
  [
    { id: 'file', label: 'file.menu' },
    { id: 'version', label: 'version.menu' },
    { id: 'settings', label: 'settings.menu' },
  ];

/**
 * Editor: the menu (☰), at every screen size. File, Version and Settings toggles at its top switch
 * what the menu shows, so one short menu replaces three. It opens on File.
 */
export function EditorMenu() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<EditorTab>('file');
  return (
    <MenuRoot onOpenChange={(open) => open && setTab('file')}>
      <MenuTrigger className={appBarIconButton} aria-label={t('nav.menu')}>
        <MenuIcon className="size-5" aria-hidden />
      </MenuTrigger>
      <MenuContent align="end" className="w-[min(20rem,calc(100vw-1rem))]">
        <DropdownMenu.RadioGroup
          value={tab}
          onValueChange={(v) => setTab(v as EditorTab)}
          className="bg-hover mb-1 grid grid-cols-3 gap-1 rounded-lg p-1"
          aria-label={t('nav.menu')}
        >
          {EDITOR_TABS.map((x) => (
            <DropdownMenu.RadioItem
              key={x.id}
              value={x.id}
              // Switching tabs keeps the menu open.
              onSelect={(e) => e.preventDefault()}
              className="text-support data-[state=checked]:bg-surface data-[state=checked]:text-strong data-[highlighted]:text-strong data-[highlighted]:ring-line-focus flex min-h-9 cursor-pointer items-center justify-center rounded-md px-2 text-sm font-semibold outline-none data-[highlighted]:ring-2 data-[state=checked]:shadow-xs"
            >
              {t(x.label)}
            </DropdownMenu.RadioItem>
          ))}
        </DropdownMenu.RadioGroup>
        {tab === 'file' && <FileMenuItems />}
        {tab === 'version' && <VersionItems showLabel={false} />}
        {tab === 'settings' && <SettingsItems />}
      </MenuContent>
    </MenuRoot>
  );
}

/** Site and documents pages: a gear button with the language. */
export function SettingsIconMenu() {
  const { t } = useTranslation();
  const menu = useHeaderMenu('settings');
  return (
    <MenuRoot {...menu}>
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
  const menu = useHeaderMenu('site');
  return (
    <MenuRoot {...menu}>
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
