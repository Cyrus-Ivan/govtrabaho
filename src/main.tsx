import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import '@fontsource-variable/inter';
import '@fontsource/roboto-mono/400.css';
import './styles/app.css';
import { showLanguage } from './i18n';
import { watchForNewVersion } from './app/recovery';
import { router } from './app/router';
import { initAnalytics } from './lib/analytics';
import { isFilipinoPath } from './lib/paths';
import { loadPrefs } from './lib/prefs';
import { applyTheme, watchSystemTheme } from './lib/theme';
import { usePrefs } from './stores/prefs';
import { startSession, useSession } from './stores/session';

applyTheme(loadPrefs().theme);
watchSystemTheme(() => usePrefs.getState().theme);
initAnalytics();
watchForNewVersion();
if (loadPrefs().lastProfileId) startSession();

// Write pending changes before the page is hidden or closed.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') void useSession.getState().flush();
});
window.addEventListener('pagehide', () => void useSession.getState().flush());

async function show() {
  // A Filipino address is a choice of language, kept for the rest of the visit.
  if (isFilipinoPath(location.pathname)) usePrefs.getState().set({ language: 'fil' });
  // Filipino text is a separate download; wait for it, so the page does not change language on screen.
  await showLanguage(loadPrefs().language);
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
}
void show();
