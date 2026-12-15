import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { SettingsIconMenu } from '@/components/layout/AppBarMenus';
import { LogoMark } from '@/components/ui/Logo';

/** Width and side padding shared by the documents page header and its content, so they line up. */
export const DOCS_CONTAINER = 'mx-auto w-full max-w-5xl px-4 sm:px-6';

/**
 * Header of the documents page: the logo (to GovTrabaho's home) with the tool's name, and settings.
 * They line up with the edges of the page content below.
 */
export function DocumentsHeader() {
  const { t } = useTranslation();
  return (
    <header className="border-line bg-surface sticky top-0 z-30 border-b">
      <div className={`${DOCS_CONTAINER} flex h-14 items-center justify-between sm:h-16`}>
        <div className="flex min-w-0 items-center gap-2.5">
          <Link to="/" className="shrink-0 rounded-lg" aria-label={t('docs.home')}>
            <LogoMark className="size-9 sm:size-10" />
          </Link>
          <h1 className="min-w-0 leading-tight">
            <span className="text-support block text-xs font-normal">{t('app.name')}</span>
            <span className="block truncate text-base font-semibold sm:text-lg">
              {t('docs.toolName')}
            </span>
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
