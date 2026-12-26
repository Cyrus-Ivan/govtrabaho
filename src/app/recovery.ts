import { isLeaving } from '@/lib/leaving';
import { useSession } from '@/stores/session';

const KEY = 'govtrabaho:reloaded-at';
/** Not again within this time: then the file is missing for another reason, and the error page shows. */
const ONCE_PER_MS = 60_000;

function mayReload(): boolean {
  // Offline, a reload would replace the page with the browser's own error.
  if (navigator.onLine === false) return false;
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < ONCE_PER_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
    return true;
  } catch {
    // Without storage there is no telling whether this already happened.
    return false;
  }
}

/**
 * A release replaces the site's files, so a page opened before it cannot load the parts it has not
 * used yet. Save what was typed and load the new version.
 */
export async function reloadForNewVersion(
  reload: () => void = () => globalThis.location.reload(),
): Promise<void> {
  if (isLeaving() || !mayReload()) return;
  const session = useSession.getState();
  await session.flush();
  // Never throw away edits that could not be stored; the error page says what to do.
  if (useSession.getState().saveState === 'error') return;
  reload();
}

export function watchForNewVersion(): void {
  window.addEventListener('vite:preloadError', () => void reloadForNewVersion());
}
