import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { UserRound, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { stripExtension } from '@/session/fileSystem';
import { personName, type ComparedFile } from './loadFiles';
import type { Cell, CompareSection, Entry } from './rows';

/** A picture from a compared file. Its address lasts only as long as it is on screen. */
function Picture({ blob, alt, className }: { blob: Blob; alt: string; className: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const made = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- made and released together
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [blob]);
  return url ? <img src={url} alt={alt} className={className} /> : null;
}

function EntryView({ entry }: { entry: Entry }) {
  return (
    <>
      {entry.title && <p className="font-semibold">{entry.title}</p>}
      {entry.lines.map((line, i) => (
        <p key={i} className={entry.title ? 'text-support' : undefined}>
          {line}
        </p>
      ))}
      {entry.lists?.map((list) => (
        <div key={list.label} className="mt-1.5">
          <p className="text-support font-semibold">{list.label}</p>
          <ul className="list-disc pl-4">
            {list.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

function CellView({ cell, file }: { cell: Cell; file: ComparedFile }) {
  const { t } = useTranslation();
  if (cell.kind === 'na') return <span className="text-support">{t('compare.na')}</span>;
  if (cell.kind === 'image') {
    const blob = file.images[cell.assetId];
    if (blob)
      return (
        <Picture
          blob={blob}
          alt={t('compare.signatureOf', { name: personName(file) })}
          className="max-h-16 max-w-full object-contain"
        />
      );
  }
  if (cell.kind === 'image' || cell.entries.length === 0)
    return (
      <span className="text-support">
        <span aria-hidden>—</span>
        <span className="sr-only">{t('compare.blank')}</span>
      </span>
    );
  if (cell.entries.length === 1) return <EntryView entry={cell.entries[0]!} />;
  return (
    <ul className={cn('grid', cell.entries.some((e) => e.title) ? 'gap-3' : 'gap-1')}>
      {cell.entries.map((entry, i) => (
        <li key={i}>
          <EntryView entry={entry} />
        </li>
      ))}
    </ul>
  );
}

/**
 * One column per file and one row per item of the form. The names stay in view when scrolling
 * down and the items when scrolling sideways. On phones an item's name is above its row instead, so
 * the answers get the whole width.
 */
export function CompareTable({
  files,
  sections,
  onRemove,
}: {
  files: ComparedFile[];
  sections: CompareSection[];
  onRemove: (key: string) => void;
}) {
  const { t } = useTranslation();
  const rows = useMemo(
    () =>
      sections.map((s) => ({
        ...s,
        rows: s.rows.map((r) => ({ ...r, cells: files.map((f) => r.cell(f.profile)) })),
      })),
    [sections, files],
  );
  const inView = 'sticky left-3 inline-block max-w-[calc(100vw-4rem)]';
  return (
    <div
      // Focusable so keyboard users can scroll it (WCAG 2.1.1).
      tabIndex={0}
      role="region"
      aria-label={t('compare.table')}
      className="border-line bg-surface relative min-h-96 flex-1 overflow-auto rounded-xl border"
    >
      <table
        style={{ '--n': files.length } as CSSProperties}
        className="w-full min-w-[calc(var(--n)*16rem)] table-fixed border-separate border-spacing-0 text-left text-sm sm:min-w-[calc(var(--n)*17rem+12rem)]"
      >
        <thead>
          <tr>
            <td className="border-line bg-surface sticky top-0 left-0 z-20 hidden w-48 border-r border-b sm:table-cell" />
            {files.map((f) => {
              const name = personName(f);
              const photo = f.images[f.profile.declaration.photoAssetId ?? ''];
              return (
                <th
                  key={f.key}
                  scope="col"
                  className="border-line bg-surface sticky top-0 z-10 border-r border-b p-3 align-top font-normal last:border-r-0"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="bg-canvas text-support grid h-14 w-11 shrink-0 place-items-center overflow-hidden rounded-md">
                      {photo ? (
                        <Picture blob={photo} alt="" className="size-full object-cover" />
                      ) : (
                        <UserRound className="size-6" aria-hidden />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 font-semibold">{name}</span>
                      {/* Tells versions of one person's PDS apart. */}
                      <span className="text-support line-clamp-3 text-xs wrap-anywhere">
                        {stripExtension(f.fileName)}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemove(f.key)}
                      aria-label={t('compare.remove', { name: f.fileName })}
                      title={t('compare.remove', { name: f.fileName })}
                      className="hover:bg-hover text-support -mt-1.5 -mr-1.5 grid size-10 shrink-0 place-items-center rounded-lg"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        {rows.map((section) => [
          <tbody key={section.id}>
            <tr>
              <th
                scope="rowgroup"
                colSpan={files.length + 1}
                className="bg-brand-weak text-brand-text border-line border-b px-3 py-2 text-sm font-bold"
              >
                <span className={inView}>{section.title}</span>
              </th>
            </tr>
          </tbody>,
          ...section.rows.map((row) => (
            <tbody key={`${section.id}.${row.id}`} data-row={row.id}>
              <tr className="sm:hidden">
                <th
                  scope="rowgroup"
                  colSpan={files.length + 1}
                  className="bg-canvas text-support px-3 py-1.5 text-xs font-semibold"
                >
                  <span className={inView}>{row.label}</span>
                </th>
              </tr>
              <tr>
                <th
                  scope="row"
                  className="border-line bg-surface text-support sticky left-0 z-[5] hidden border-r border-b p-3 align-top font-semibold sm:table-cell"
                >
                  {row.label}
                </th>
                {row.cells.map((cell, i) => (
                  <td
                    key={files[i]!.key}
                    className="border-line border-r border-b p-3 align-top wrap-anywhere last:border-r-0"
                  >
                    <CellView cell={cell} file={files[i]!} />
                  </td>
                ))}
              </tr>
            </tbody>
          )),
        ])}
      </table>
    </div>
  );
}
