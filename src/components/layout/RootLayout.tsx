import { useEffect } from 'react';
import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Footer } from './Footer';
import { InfoStrip } from './InfoStrip';
import { SiteHeader } from './SiteHeader';
import { usePageTitle } from './usePageTitle';
import { FileLayer } from '@/features/session/FileLayer';
import { isFilipinoPath, plainPath } from '@/lib/paths';
import { usePrefs } from '@/stores/prefs';

/**
 * App shell. Public pages get the site header and footer. The tools bring their own header, like a
 * document app: the builder under /pds (documents page and editor) and Compare.
 */
export function RootLayout() {
  const { t } = useTranslation();
  usePageTitle();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const inTool = /^\/(pds|compare)(\/|$)/.test(pathname);
  // The landing page puts the footer inside its last full-screen section.
  const onLanding = plainPath(pathname) === '/';

  // Choosing English on a page's Filipino address goes to its plain one.
  const navigate = useNavigate();
  const language = usePrefs((s) => s.language);
  useEffect(() => {
    if (language === 'en' && isFilipinoPath(pathname))
      void navigate({ to: plainPath(pathname), replace: true });
  }, [language, pathname, navigate]);
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="bg-brand sr-only z-50 rounded-lg px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('app.skipToContent')}
      </a>
      {!inTool && (
        <>
          <SiteHeader />
          {onLanding && <InfoStrip />}
        </>
      )}
      <div id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <Outlet />
      </div>
      {!inTool && !onLanding && <Footer />}
      <FileLayer />
    </div>
  );
}
