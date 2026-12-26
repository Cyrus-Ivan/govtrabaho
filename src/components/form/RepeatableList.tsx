import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowDownUp, ArrowUp, Plus, Trash2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface RepeatableListProps<T extends { id: string }> {
  items: T[];
  onChange: (items: T[]) => void;
  /** A new, empty item (with a fresh id). */
  create: () => T;
  /** Card heading, e.g. "Child 2". */
  title: (item: T, index: number) => string;
  /** The item's fields. `set` replaces the item. */
  renderItem: (item: T, index: number, set: (next: T) => void) => ReactNode;
  addLabel: string;
  emptyText: string;
  /** Optional "Sort by date" action (plan FR-1.3). Returns the sorted list. */
  sort?: { label: string; apply: (items: T[]) => T[] };
  /** Rows the official page holds; later items go to a continuation sheet. */
  pageCapacity?: { rows: number; note: string };
  max?: number;
}

/**
 * Repeating entries as cards (plan FR-1.3): add, delete, move up/down (buttons work with touch,
 * mouse, and keyboard), and an optional sort. Focus moves to the new card after adding, and to the
 * next sensible control after deleting, so keyboard and screen reader users keep their place. The
 * last deleted item can be put back until the section is left.
 */
export function RepeatableList<T extends { id: string }>({
  items,
  onChange,
  create,
  title,
  renderItem,
  addLabel,
  emptyText,
  sort,
  pageCapacity,
  max = 200,
}: RepeatableListProps<T>) {
  const { t } = useTranslation();
  const listRef = useRef<HTMLOListElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  /** Where focus goes after the list re-renders with the change. */
  const pendingFocus = useRef<
    { id: string; on: 'field' | 'heading' | 'up' | 'down' } | 'add' | null
  >(null);
  const setFocusTarget = (target: NonNullable<typeof pendingFocus.current>) => {
    pendingFocus.current = target;
  };
  const [announcement, setAnnouncement] = useState('');
  const [deleted, setDeleted] = useState<{ item: T; index: number; title: string } | null>(null);
  // Another tab may have brought it back already.
  const undoable = deleted && !items.some((x) => x.id === deleted.item.id) ? deleted : null;

  useEffect(() => {
    const focusTarget = pendingFocus.current;
    if (!focusTarget) return;
    pendingFocus.current = null;
    if (focusTarget === 'add') {
      addRef.current?.focus();
    } else {
      const card = listRef.current?.querySelector<HTMLElement>(
        `[data-item-id="${CSS.escape(focusTarget.id)}"]`,
      );
      const q = (sel: string) => card?.querySelector<HTMLElement>(sel);
      const { on } = focusTarget;
      // A move button is disabled at the ends of the list; fall back to the other one.
      const other = on === 'up' ? 'down' : 'up';
      const target =
        on === 'field'
          ? q('input, select, textarea')
          : on === 'heading'
            ? q('h3')
            : (q(`[data-action="${on}"]:not(:disabled)`) ??
              q(`[data-action="${other}"]:not(:disabled)`) ??
              q('h3'));
      target?.focus();
    }
  });

  const add = () => {
    const item = create();
    onChange([...items, item]);
    setFocusTarget({ id: item.id, on: 'field' });
    setAnnouncement(t('list.added', { title: title(item, items.length) }));
  };

  const remove = (index: number) => {
    const removed = items[index]!;
    const next = items.filter((_, i) => i !== index);
    onChange(next);
    setDeleted({ item: removed, index, title: title(removed, index) });
    const neighbour = next[index] ?? next[index - 1];
    setFocusTarget(neighbour ? { id: neighbour.id, on: 'heading' } : 'add');
    setAnnouncement(t('list.removed', { title: title(removed, index) }));
  };

  const undo = () => {
    if (!undoable) return;
    const next = [...items];
    next.splice(undoable.index, 0, undoable.item);
    onChange(next);
    setDeleted(null);
    setFocusTarget({ id: undoable.item.id, on: 'heading' });
    setAnnouncement(t('list.restored', { title: undoable.title }));
  };

  const move = (index: number, delta: -1 | 1) => {
    const to = index + delta;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    [next[index], next[to]] = [next[to]!, next[index]!];
    onChange(next);
    setFocusTarget({ id: items[index]!.id, on: delta < 0 ? 'up' : 'down' });
    setAnnouncement(t('list.moved', { title: title(items[index]!, index), position: to + 1 }));
  };

  const replace = (index: number) => (item: T) =>
    onChange(items.map((x, i) => (i === index ? item : x)));

  return (
    <div className="grid grid-cols-1 gap-3 @lg:col-span-2">
      {items.length === 0 ? (
        <p className="text-support border-line rounded-lg border border-dashed p-4 text-sm">
          {emptyText}
        </p>
      ) : (
        <ol ref={listRef} className="grid grid-cols-1 gap-3">
          {items.map((item, index) => {
            const heading = title(item, index);
            const overflow = pageCapacity && index === pageCapacity.rows;
            return (
              <li key={item.id} data-item-id={item.id} className="grid grid-cols-1 gap-3">
                {overflow && (
                  <p className="text-support text-sm" role="note">
                    {pageCapacity.note}
                  </p>
                )}
                <div className="border-line bg-canvas @container grid grid-cols-1 gap-4 rounded-lg border p-3 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 tabIndex={-1} className="font-semibold outline-offset-4">
                      {heading}
                    </h3>
                    <div className="flex items-center gap-1">
                      <IconButton
                        label={t('list.moveUp', { title: heading })}
                        action="up"
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                      >
                        <ArrowUp className="size-4" aria-hidden />
                      </IconButton>
                      <IconButton
                        label={t('list.moveDown', { title: heading })}
                        action="down"
                        disabled={index === items.length - 1}
                        onClick={() => move(index, 1)}
                      >
                        <ArrowDown className="size-4" aria-hidden />
                      </IconButton>
                      <IconButton
                        label={t('list.remove', { title: heading })}
                        onClick={() => remove(index)}
                        danger
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </IconButton>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
                    {renderItem(item, index, replace(index))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {undoable && (
        <div className="bg-hover flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg py-1 pr-1 pl-3 text-sm">
          <span aria-hidden>{t('list.removed', { title: undoable.title })}</span>
          <Button
            variant="ghost"
            size="sm"
            className="text-link min-h-11"
            onClick={undo}
            disabled={items.length >= max}
            aria-label={t('list.undoRemove', { title: undoable.title })}
            leftIcon={<Undo2 className="size-4" aria-hidden />}
          >
            {t('list.undo')}
          </Button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          ref={addRef}
          variant="outline"
          onClick={add}
          disabled={items.length >= max}
          leftIcon={<Plus className="size-4" aria-hidden />}
        >
          {addLabel}
        </Button>
        {sort && items.length > 1 && (
          <Button
            variant="ghost"
            onClick={() => {
              onChange(sort.apply(items));
              setAnnouncement(t('list.sorted'));
            }}
            leftIcon={<ArrowDownUp className="size-4" aria-hidden />}
          >
            {sort.label}
          </Button>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

function IconButton({
  label,
  action,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  action?: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-action={action}
      disabled={disabled}
      onClick={onClick}
      className={`hover:bg-hover grid size-[44px] place-items-center rounded-lg disabled:opacity-40 ${danger ? 'text-danger-text' : 'text-support'}`}
    >
      {children}
    </button>
  );
}
