import { Outlet, useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { AppBar } from './AppBar';
import { Footer } from './Footer';
import { InfoStrip } from './InfoStrip';
import { FileLayer } from '@/features/session/FileLayer';

export function RootLayout() {
  const { t } = useTranslation();
  const inWizard = useRouterState({ select: (s) => s.location.pathname.startsWith('/pds') });
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="bg-brand sr-only z-50 rounded-lg px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('app.skipToContent')}
      </a>
      <InfoStrip />
      <AppBar />
      <div id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <Outlet />
      </div>
      {!inWizard && <Footer />}
      <FileLayer />
    </div>
  );
}
