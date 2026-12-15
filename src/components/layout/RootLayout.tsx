import { Outlet, useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { AppBar } from './AppBar';
import { Footer } from './Footer';
import { InfoStrip } from './InfoStrip';
import { SiteHeader } from './SiteHeader';
import { FileLayer } from '@/features/session/FileLayer';

/**
 * App shell. Public pages get the site header (and the info strip on the landing page); the
 * documents page brings its own header; the PDS builder keeps the app bar.
 */
export function RootLayout() {
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const inWizard = pathname.startsWith('/pds/');
  // The documents page brings its own header, like a document app.
  const onDocuments = pathname === '/pds';
  // The landing page puts the footer inside its last full-screen section.
  const onLanding = pathname === '/';
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="bg-brand sr-only z-50 rounded-lg px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('app.skipToContent')}
      </a>
      {onDocuments ? null : inWizard ? (
        <AppBar />
      ) : (
        <>
          <SiteHeader />
          {onLanding && <InfoStrip />}
        </>
      )}
      <div id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <Outlet />
      </div>
      {!inWizard && !onDocuments && !onLanding && <Footer />}
      <FileLayer />
    </div>
  );
}
