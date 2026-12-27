import { unlessLeaving } from '@/lib/leaving';
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu as MenuIcon, Settings2 } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { appBarIconButton, siteNavLink } from './appBarStyles';
import { SectionLink } from './SectionLink';
import { SITE_SECTIONS } from './siteSections';

/** Ready-made pages keep the plain icons: a real button there would do nothing until the app starts. */
const loadMenus = unlessLeaving(() =>
  import.meta.env.SSR ? new Promise<never>(() => {}) : import('./AppBarMenus'),
);
const SettingsIconMenu = lazy(() => loadMenus().then((m) => ({ default: m.SettingsIconMenu })));
const SiteNavMenu = lazy(() => loadMenus().then((m) => ({ default: m.SiteNavMenu })));

/**
 * Header of the public site (landing, help, privacy, about): the logo and name (top of the landing
 * page), links that scroll to the landing page's sections, and settings (language).
 * Below 1024px the section links collapse into one menu.
 */
export function SiteHeader() {
  const { t } = useTranslation();
  return (
    <header className="border-line bg-surface sticky top-0 z-30 border-b shadow-sm">
      <div className="container-page flex h-14 items-center gap-2 sm:h-16 sm:gap-3">
        <SectionLink className="flex shrink-0 items-center gap-2 rounded-lg pr-1">
          <LogoMark className="size-8 sm:size-9" />
          <span className="text-brand-text text-base font-bold tracking-tight">
            {t('app.name')}
          </span>
        </SectionLink>

        <nav aria-label={t('nav.site')} className="ml-auto hidden items-center gap-1 lg:flex">
          {SITE_SECTIONS.map((s) => (
            <SectionLink key={s.id} section={s.id} className={siteNavLink}>
              {t(s.label)}
            </SectionLink>
          ))}
        </nav>

        <div className="-mr-2.5 ml-auto flex items-center lg:ml-0">
          <div data-menu="settings">
            <Suspense
              fallback={
                <span className={appBarIconButton} aria-hidden>
                  <Settings2 className="size-5" />
                </span>
              }
            >
              <SettingsIconMenu />
            </Suspense>
          </div>
          <div data-menu="site" className="lg:hidden">
            <Suspense
              fallback={
                <span className={appBarIconButton} aria-hidden>
                  <MenuIcon className="size-5" />
                </span>
              }
            >
              <SiteNavMenu />
            </Suspense>
          </div>
        </div>
      </div>
    </header>
  );
}
