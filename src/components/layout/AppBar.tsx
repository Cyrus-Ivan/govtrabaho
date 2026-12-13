import { lazy, Suspense } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ChevronDown, MoreVertical, Settings2 } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { SaveStatus } from './SaveStatus';
import { appBarIconButton, fileMenuTrigger } from './appBarStyles';

const FileMenu = lazy(() => import('./AppBarMenus').then((m) => ({ default: m.FileMenu })));
const ActionMenus = lazy(() => import('./AppBarMenus').then((m) => ({ default: m.ActionMenus })));

const navLink =
  'rounded-lg px-3 py-2 text-sm font-medium text-support hover:bg-hover hover:text-strong ' +
  'data-[status=active]:text-brand-text';

/**
 * App bar. Responsive behaviour (plan §6.3):
 *  - < 768px: logo, save status, version, and one overflow menu (file, settings, links)
 *  - ≥ 768px: File menu and a settings menu appear
 *  - ≥ 1024px: primary navigation links appear
 */
export function AppBar() {
  const { t } = useTranslation();
  return (
    <header className="border-line bg-surface/95 supports-[backdrop-filter]:bg-surface/85 sticky top-0 z-30 border-b backdrop-blur">
      <div className="container-page flex h-14 items-center gap-2 sm:h-16 sm:gap-3">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-lg pr-1"
          aria-label={t('app.name')}
        >
          <LogoMark className="size-8 sm:size-9" />
          <span className="hidden flex-col leading-tight min-[400px]:flex">
            <span className="text-kapwa-brand-900 text-base font-bold tracking-tight dark:text-white">
              {t('app.name')}
            </span>
            <span className="text-support hidden text-xs sm:block">{t('app.tagline')}</span>
          </span>
        </Link>

        <div className="hidden md:block">
          <Suspense
            fallback={
              <span className={fileMenuTrigger} aria-hidden>
                {t('file.menu')}
                <ChevronDown className="text-support size-4" />
              </span>
            }
          >
            <FileMenu />
          </Suspense>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          <Link to="/pds/$step" params={{ step: 'personal' }} className={navLink}>
            {t('nav.builder')}
          </Link>
          <Link to="/privacy" className={navLink}>
            {t('nav.privacy')}
          </Link>
          <Link to="/about" className={navLink}>
            {t('nav.about')}
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <SaveStatus />
          <Suspense
            fallback={
              <span className={appBarIconButton} aria-hidden>
                <MoreVertical className="size-5 md:hidden" />
                <Settings2 className="hidden size-5 md:block" />
              </span>
            }
          >
            <ActionMenus />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
