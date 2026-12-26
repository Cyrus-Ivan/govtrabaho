import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import '@fontsource-variable/inter';
import '@fontsource/roboto-mono/400.css';
import './styles/app.css';
import './i18n';
import { watchForNewVersion } from './app/recovery';
import { router } from './app/router';
import { initAnalytics } from './lib/analytics';
import { loadPrefs } from './lib/prefs';
import { applyTheme, watchSystemTheme } from './lib/theme';
import { usePrefs } from './stores/prefs';
import { useSession } from './stores/session';

applyTheme(loadPrefs().theme);
watchSystemTheme(() => usePrefs.getState().theme);
initAnalytics();
watchForNewVersion();
void useSession.getState().init();

// Write pending changes before the page is hidden or closed.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') void useSession.getState().flush();
});
window.addEventListener('pagehide', () => void useSession.getState().flush());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
