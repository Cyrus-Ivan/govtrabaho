import type { Prefs } from './prefs';

export type ThemePref = Prefs['theme'];

const media = () => globalThis.matchMedia?.('(prefers-color-scheme: dark)');

export function resolveTheme(pref: ThemePref): 'light' | 'dark' {
  if (pref === 'system') return media()?.matches ? 'dark' : 'light';
  return pref;
}

/** Apply the theme class Kapwa expects (`.dark`) on <html>. */
export function applyTheme(pref: ThemePref): void {
  const root = document.documentElement;
  const resolved = resolveTheme(pref);
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;
}

/** Keep "system" in sync with OS changes. Returns an unsubscribe function. */
export function watchSystemTheme(getPref: () => ThemePref): () => void {
  const m = media();
  if (!m) return () => {};
  const onChange = () => {
    if (getPref() === 'system') applyTheme('system');
  };
  m.addEventListener('change', onChange);
  return () => m.removeEventListener('change', onChange);
}
