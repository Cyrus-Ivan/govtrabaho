import { useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { LABEL_MAX } from '@/model/constants';
import { Copy, Download, ExternalLink, FileText, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { MenuContent, MenuItem, MenuRoot, MenuSeparator, MenuTrigger } from '@/components/ui/Menu';
import { cn } from '@/lib/cn';

export interface DocumentRowData {
  id: string;
  /** Shown name: the document's own name, else the applicant's name. */
  name: string;
  /** The document's own name ('' when named after the applicant). */
  label: string;
  updatedAt: string;
  version: string;
  progress: number;
  fileName: string | null;
  fileDirty: boolean;
}

export interface DocumentActions {
  open: (id: string) => void;
  rename: (id: string, label: string) => Promise<void>;
  copy: (id: string, name: string) => Promise<void>;
  /** Save the document as a .govtrabaho file (opens the Save dialog). */
  download: (id: string) => Promise<void>;
  remove: (id: string, name: string) => Promise<void>;
}

interface DocumentItemProps {
  row: DocumentRowData;
  view: 'grid' | 'list';
  actions: DocumentActions;
}

/** One document on the documents page, as a card (grid) or a row (list), with its own menu. */
export function DocumentItem({ row, view, actions }: DocumentItemProps) {
  const { t, i18n } = useTranslation();
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState('');
  const renameNext = useRef(false);

  const updated = new Intl.DateTimeFormat(i18n.language === 'fil' ? 'fil-PH' : 'en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(row.updatedAt));
  const fileText = !row.fileName
    ? t('file.notSaved')
    : row.fileDirty
      ? t('file.unsavedIn', { name: row.fileName })
      : t('file.savedIn', { name: row.fileName });

  const startRename = () => {
    setDraft(row.label || row.name);
    setRenaming(true);
  };
  const commitRename = async () => {
    setRenaming(false);
    if (draft.trim() !== row.label) await actions.rename(row.id, draft);
  };

  const title = renaming ? (
    <input
      autoFocus
      value={draft}
      maxLength={LABEL_MAX}
      aria-label={t('doc.title')}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={() => void commitRename()}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') {
          setDraft(row.label || row.name);
          setRenaming(false);
        }
      }}
      className="border-line-focus bg-surface min-w-0 flex-1 rounded-md border px-2 py-1 text-sm font-semibold outline-none"
    />
  ) : (
    <Link
      to="/pds/d/$docId/$step"
      params={{ docId: row.id, step: 'personal' }}
      className="min-w-0 flex-1 truncate text-sm font-semibold after:absolute after:inset-0 after:content-['']"
    >
      {row.name}
    </Link>
  );

  const menu = (
    <MenuRoot>
      <MenuTrigger
        className="hover:bg-hover relative z-10 grid size-10 shrink-0 place-items-center rounded-full"
        aria-label={t('docs.actionsFor', { name: row.name })}
      >
        <MoreVertical className="size-5" aria-hidden />
      </MenuTrigger>
      <MenuContent
        align="end"
        onCloseAutoFocus={(e) => {
          if (!renameNext.current) return;
          // Only now: a closing menu takes the focus back, which would end the renaming.
          renameNext.current = false;
          e.preventDefault();
          startRename();
        }}
      >
        <MenuItem icon={<ExternalLink />} onSelect={() => actions.open(row.id)}>
          {t('docs.open')}
        </MenuItem>
        <MenuItem icon={<Pencil />} onSelect={() => (renameNext.current = true)}>
          {t('docs.rename')}
        </MenuItem>
        <MenuItem icon={<Copy />} onSelect={() => void actions.copy(row.id, row.name)}>
          {t('doc.makeCopy')}
        </MenuItem>
        <MenuItem icon={<Download />} onSelect={() => void actions.download(row.id)}>
          {t('docs.download')}
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          icon={<Trash2 />}
          className="text-danger-text"
          onSelect={() => void actions.remove(row.id, row.name)}
        >
          {t('docs.remove')}
        </MenuItem>
      </MenuContent>
    </MenuRoot>
  );

  const progress = (
    <span
      className="bg-hover block h-1.5 w-full overflow-hidden rounded-full"
      role="progressbar"
      aria-label={t('wizard.percentComplete', { percent: row.progress })}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={row.progress}
    >
      <span className="bg-brand block h-full" style={{ width: `${row.progress}%` }} />
    </span>
  );

  if (view === 'list') {
    return (
      <li className="hover:bg-hover relative flex items-center gap-3 px-3 py-2 first:rounded-t-xl last:rounded-b-xl sm:px-4">
        <FileText className="text-brand-text size-5 shrink-0" aria-hidden />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex min-w-0 flex-1 items-center">{title}</div>
          <span className="text-support text-xs sm:w-24">PDS {row.version}</span>
          <span
            className={cn(
              'truncate text-xs sm:w-56',
              row.fileDirty ? 'text-warning-text' : 'text-success-text',
            )}
          >
            {fileText}
          </span>
          <span className="text-support text-xs sm:w-40">{updated}</span>
          <span className="hidden w-20 sm:block">{progress}</span>
        </div>
        {menu}
      </li>
    );
  }

  return (
    <li className="border-line bg-surface hover:border-line-brand relative flex flex-col overflow-hidden rounded-lg border shadow-xs transition-colors">
      <div
        className="bg-canvas border-line grid aspect-[4/3] place-items-center border-b"
        aria-hidden
      >
        <div className="bg-surface border-line grid aspect-[1/1.3] h-4/5 content-start gap-1.5 rounded-sm border p-2 shadow-xs">
          <span className="text-brand-text text-[0.6rem] font-bold">PDS {row.version}</span>
          <span className="bg-hover h-1 w-full rounded" />
          <span className="bg-hover h-1 w-4/5 rounded" />
          <span className="bg-hover h-1 w-full rounded" />
          <span className="bg-hover h-1 w-3/5 rounded" />
        </div>
      </div>
      <div className="grid gap-1.5 p-3 pr-1">
        <div className="flex min-w-0 items-center gap-1">
          {title}
          {menu}
        </div>
        <span className="text-support -mt-2 text-xs">{updated}</span>
        <span
          className={cn(
            'truncate pr-2 text-xs',
            row.fileDirty ? 'text-warning-text' : 'text-success-text',
          )}
        >
          {fileText}
        </span>
        <span className="pr-2">{progress}</span>
      </div>
    </li>
  );
}
