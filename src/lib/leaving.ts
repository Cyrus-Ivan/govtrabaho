/**
 * Whether the visitor is on the way to another page. Firefox reports the files it stops downloading
 * then as missing, and treating that as a real failure (reloading) would cancel where they are going.
 */
let leavingSince: number | null = null;

/** A page still here after this long is staying: the visitor pressed Stop, or it was a download. */
const STAYED_AFTER_MS = 10_000;

export const isLeaving = () => leavingSince !== null && Date.now() - leavingSince < STAYED_AFTER_MS;

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => (leavingSince = Date.now()));
  // Shown again by the Back button, as it was left.
  window.addEventListener('pageshow', () => (leavingSince = null));
}

/** For code loaded on demand: a download stopped by leaving stays pending instead of failing. */
export const unlessLeaving =
  <T>(load: () => Promise<T>) =>
  (): Promise<T> =>
    load().catch((error: unknown) => {
      if (isLeaving()) return new Promise<T>(() => {});
      throw error;
    });
