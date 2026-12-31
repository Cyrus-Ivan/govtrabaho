import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { LogoMark } from '@/components/ui/Logo';
import { SettingsIconMenu } from './AppBarMenus';

/**
 * Header of a tool's own screen: the logo (to GovTrabaho's home) with the tool's name, and settings.
 * `container` sets the width and side padding, so they line up with the page content below.
 */
export function ToolHeader({ title, container }: { title: string; container: string }) {
  const { t } = useTranslation();
  return (
    <header className="border-line bg-surface sticky top-0 z-30 border-b">
      <div className={`${container} flex h-14 items-center justify-between sm:h-16`}>
        <div className="flex min-w-0 items-center gap-2.5">
          <Link to="/" className="shrink-0 rounded-lg" aria-label={t('docs.home')}>
            <LogoMark className="size-9 sm:size-10" />
          </Link>
          <h1 className="min-w-0 leading-tight">
            <span className="text-support block text-xs font-normal">{t('app.name')}</span>
            <span className="block truncate text-base font-semibold sm:text-lg">{title}</span>
          </h1>
        </div>
        {/* The button is 40px around a 20px icon: pull it out so the icon meets the content edge. */}
        <div className="-mr-2.5">
          <SettingsIconMenu />
        </div>
      </div>
    </header>
  );
}
