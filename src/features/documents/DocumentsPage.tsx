import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowDownAZ,
  CalendarClock,
  FileText,
  LayoutGrid,
  List,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { InAppBrowserNote } from '@/components/ui/InAppBrowserNote';
import { StorageProblem } from '@/components/ui/StorageProblem';
import { overallProgress } from '@/features/wizard/progress';
import { VERSION_INFO } from '@/forms/versions';
import type { DocumentSummary } from '@/lib/profiles';
import { updatePrefs, loadPrefs } from '@/lib/prefs';
import { cn } from '@/lib/cn';
import { profileDisplayName } from '@/model/profile';
import { requestOpen, requestSave } from '@/stores/fileUi';
import { usePrefs } from '@/stores/prefs';
import { isFileDirty, useSession } from '@/stores/session';
import { DOCS_CONTAINER, DocumentsHeader } from './DocumentsHeader';
import { DocumentItem, type DocumentRowData } from './DocumentItem';
import { UnreadableDocuments } from './UnreadableDocuments';
import { useOpenDocument } from './navigation';

const repo = () => import('@/lib/profiles');

/** Write the open document's last changes first, so the list is up to date. */
async function loadDocuments(): Promise<DocumentSummary[]> {
  await useSession.getState().flush();
  return (await repo()).listDocuments();
}

/**
 * The PDS & WES Builder's home: start a new PDS, open a .govtrabaho file, or find a document kept
 * in this browser.
 */
export function DocumentsPage() {
  const { t, i18n } = useTranslation();
  // Kept out of the URL: people search for names, and URLs end up in history and server logs.
  const [q, setQuery] = useState('');
  const openDocument = useOpenDocument();
  const startNew = useSession((s) => s.startNew);
  const view = usePrefs((s) => s.docsView);
  const sort = usePrefs((s) => s.docsSort);
  const setPrefs = usePrefs((s) => s.set);
  const [docs, setDocs] = useState<DocumentSummary[] | null>(null);
  const [blocked, setBlocked] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setDocs(await loadDocuments());
      setBlocked(false);
    } catch {
      setBlocked(true);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    loadDocuments().then(
      (list) => alive && setDocs(list),
      () => alive && setBlocked(true),
    );
    return () => {
      alive = false;
    };
  }, []);

  // A document saved to a file from here (Download) changes its "Saved in …" status.
  useEffect(
    () =>
      useSession.subscribe((state, prev) => {
        if (state.file !== prev.file) void refresh();
      }),
    [refresh],
  );

  const create = async () => {
    const profile = await startNew();
    await openDocument(profile.id);
  };

  const rows = useMemo<DocumentRowData[]>(() => {
    if (!docs) return [];
    const needle = q.trim().toLowerCase();
    const list = docs.map(({ profile, file }) => ({
      id: profile.id,
      name: profileDisplayName(profile, t('file.untitled')),
      label: profile.meta.label,
      updatedAt: profile.meta.updatedAt,
      version: VERSION_INFO[profile.meta.pdsVersion].shortLabel,
      progress: Math.round(overallProgress(profile) * 100),
      fileName: file?.name ?? null,
      fileDirty: isFileDirty(profile, file),
    }));
    const filtered = needle
      ? list.filter(
          (d) =>
            d.name.toLowerCase().includes(needle) ||
            (d.fileName?.toLowerCase().includes(needle) ?? false),
        )
      : list;
    return sort === 'name'
      ? [...filtered].sort((a, b) => a.name.localeCompare(b.name, i18n.language))
      : filtered;
  }, [docs, q, sort, t, i18n.language]);

  const actions = {
    open: (id: string) => void openDocument(id),
    rename: async (id: string, label: string) => {
      const session = useSession.getState();
      if (session.profile?.id === id) {
        session.setLabel(label);
        await session.flush();
      } else {
        await (await repo()).renameProfile(id, label);
      }
      await refresh();
    },
    copy: async (id: string, name: string) => {
      await useSession.getState().flush();
      await (await repo()).duplicateProfile(id, t('doc.copyOf', { name }));
      await refresh();
    },
    download: async (id: string) => {
      // Saving works on the open document, so make this one the open document first.
      if (await useSession.getState().switchProfile(id)) requestSave();
    },
    remove: async (id: string, name: string) => {
      if (!globalThis.confirm(t('docs.removeConfirm', { name }))) return;
      const session = useSession.getState();
      if (session.profile?.id === id) session.reset();
      await (await repo()).deleteProfile(id);
      if (loadPrefs().lastProfileId === id) updatePrefs({ lastProfileId: null });
      await refresh();
    },
  };

  return (
    <>
      <DocumentsHeader />
      <main className="flex-1">
        <section aria-label={t('docs.toolName')} className="bg-canvas border-line border-b">
          <div className={`${DOCS_CONTAINER} py-6`}>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                className="w-full sm:w-auto"
                onClick={() => void create()}
                leftIcon={<Plus className="size-5" aria-hidden />}
              >
                {t('docs.newPds')}
              </Button>
              <Button
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => requestOpen()}
                leftIcon={<Upload className="size-5" aria-hidden />}
              >
                {t('docs.openFile')}
              </Button>
              <div className="relative w-full md:w-auto md:min-w-64 md:flex-1">
                <Search
                  className="text-support pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2"
                  aria-hidden
                />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('docs.search')}
                  aria-label={t('docs.search')}
                  className="bg-surface focus:border-line-focus border-line-strong min-h-11 w-full rounded-full border pr-10 pl-10 text-base outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={t('docs.clearSearch')}
                    className="hover:bg-hover absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="recent-title" className={`${DOCS_CONTAINER} py-6`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="recent-title" className="text-base font-semibold">
              {q ? t('docs.results', { query: q }) : t('docs.recent')}
            </h2>
            <div className="-mr-2.5 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPrefs({ docsSort: sort === 'name' ? 'updated' : 'name' })}
                className="hover:bg-hover text-support flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm"
              >
                {sort === 'name' ? (
                  <ArrowDownAZ className="size-4" aria-hidden />
                ) : (
                  <CalendarClock className="size-4" aria-hidden />
                )}
                {sort === 'name' ? t('docs.sortName') : t('docs.sortUpdated')}
              </button>
              <button
                type="button"
                onClick={() => setPrefs({ docsView: view === 'grid' ? 'list' : 'grid' })}
                className="hover:bg-hover text-support grid size-10 place-items-center rounded-lg"
                aria-label={view === 'grid' ? t('docs.viewList') : t('docs.viewGrid')}
                title={view === 'grid' ? t('docs.viewList') : t('docs.viewGrid')}
              >
                {view === 'grid' ? (
                  <List className="size-5" aria-hidden />
                ) : (
                  <LayoutGrid className="size-5" aria-hidden />
                )}
              </button>
            </div>
          </div>

          <div className="mb-4 empty:hidden">
            <InAppBrowserNote />
          </div>

          {blocked ? (
            <StorageProblem onRetry={() => void refresh()} />
          ) : docs === null ? (
            <div aria-busy="true" className="h-40" />
          ) : rows.length === 0 ? (
            <div className="border-line text-support grid justify-items-center gap-2 rounded-xl border border-dashed p-10 text-center">
              <FileText className="size-10" aria-hidden />
              <p className="text-strong font-semibold">
                {q ? t('docs.noResults') : t('docs.empty')}
              </p>
              {!q && <p className="max-w-md text-sm">{t('docs.emptyBody')}</p>}
            </div>
          ) : (
            <ul
              aria-labelledby="recent-title"
              className={cn(
                view === 'grid'
                  ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'
                  : 'border-line divide-line divide-y rounded-xl border',
              )}
            >
              {rows.map((row) => (
                <DocumentItem key={row.id} row={row} view={view} actions={actions} />
              ))}
            </ul>
          )}

          <UnreadableDocuments refreshKey={docs} />

          <p className="text-support mt-8 text-xs">
            {t('docs.storageNote')}{' '}
            <Link to="/privacy" className="text-link underline underline-offset-4">
              {t('nav.privacy')}
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
