import { DEFAULT_PAPER, isPaperSettings, type PaperSettings } from '@/model/paper';

/**
 * Small per-browser preferences in localStorage (plan §5.6).
 * Never stores form data. Every access is guarded: storage can be blocked or throw.
 */
const STORAGE_KEY = 'govtrabaho:prefs:v1';

export interface Prefs {
  language: 'en' | 'fil';
  theme: 'system' | 'light' | 'dark';
  lastProfileId: string | null;
  paper: PaperSettings;
  dismissedTips: string[];
  /** Documents page: grid of cards or a list, and the order of recent documents. */
  docsView: 'grid' | 'list';
  docsSort: 'updated' | 'name';
}

export const DEFAULT_PREFS: Prefs = {
  language: 'en',
  theme: 'system',
  lastProfileId: null,
  paper: DEFAULT_PAPER,
  dismissedTips: [],
  docsView: 'grid',
  docsSort: 'updated',
};

/** Keep only valid fields from untrusted stored data. Invalid data means defaults. */
export function sanitizePrefs(raw: unknown): Prefs | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const out = structuredClone(DEFAULT_PREFS);
  if ('language' in r) {
    if (r.language !== 'en' && r.language !== 'fil') return null;
    out.language = r.language;
  }
  if ('theme' in r) {
    if (r.theme !== 'system' && r.theme !== 'light' && r.theme !== 'dark') return null;
    out.theme = r.theme;
  }
  if ('lastProfileId' in r) {
    if (r.lastProfileId !== null && typeof r.lastProfileId !== 'string') return null;
    out.lastProfileId = r.lastProfileId;
  }
  if ('paper' in r) {
    if (!isPaperSettings(r.paper)) return null;
    out.paper = r.paper;
  }
  if ('dismissedTips' in r) {
    if (!Array.isArray(r.dismissedTips) || !r.dismissedTips.every((x) => typeof x === 'string'))
      return null;
    out.dismissedTips = r.dismissedTips.slice(0, 100);
  }
  if ('docsView' in r) {
    if (r.docsView !== 'grid' && r.docsView !== 'list') return null;
    out.docsView = r.docsView;
  }
  if ('docsSort' in r) {
    if (r.docsSort !== 'updated' && r.docsSort !== 'name') return null;
    out.docsSort = r.docsSort;
  }
  return out;
}

export function loadPrefs(): Prefs {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PREFS);
    return sanitizePrefs(JSON.parse(raw)) ?? structuredClone(DEFAULT_PREFS);
  } catch {
    return structuredClone(DEFAULT_PREFS);
  }
}

export function savePrefs(prefs: Prefs): void {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Storage unavailable (private mode, quota, blocked). Preferences are a convenience only.
  }
}

export function updatePrefs(patch: Partial<Prefs>): Prefs {
  const next = { ...loadPrefs(), ...patch };
  savePrefs(next);
  return next;
}

export function clearPrefs(): void {
  try {
    globalThis.localStorage?.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
