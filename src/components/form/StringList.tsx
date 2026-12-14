import { useState, type ReactNode } from 'react';
import { newId } from '@/model/profile';
import { RepeatableList, type RepeatableListProps } from './RepeatableList';

interface Row {
  id: string;
  text: string;
}

export interface StringListProps extends Omit<
  RepeatableListProps<Row>,
  'items' | 'onChange' | 'create' | 'renderItem' | 'sort'
> {
  /** The stored list of plain strings. */
  values: string[];
  onChange: (values: string[]) => void;
  /** The item's single field. `index` addresses validation issues (strings have no ids). */
  renderItem: (text: string, index: number, set: (text: string) => void) => ReactNode;
}

/** Pair stored strings with ids, keeping the ids of rows whose text is unchanged in place. */
function withIds(values: string[], previous: Row[]): Row[] {
  return values.map((text, i) => {
    const old = previous[i];
    return old && old.text === text ? old : { id: old?.id ?? newId(), text };
  });
}

/**
 * A `RepeatableList` for lists the profile stores as plain strings (skills, recognitions,
 * memberships). Rows get ids that last for the session, so focus and moves work as in other
 * lists; the profile only ever receives the strings.
 */
export function StringList({ values, onChange, renderItem, ...list }: StringListProps) {
  const [rows, setRows] = useState<Row[]>(() => withIds(values, []));

  // Outside changes (a file opened, another tab) replace the rows, keeping ids where possible.
  let items = rows;
  if (rows.length !== values.length || rows.some((r, i) => r.text !== values[i])) {
    items = withIds(values, rows);
    setRows(items);
  }

  return (
    <RepeatableList
      {...list}
      items={items}
      onChange={(next) => {
        setRows(next);
        onChange(next.map((r) => r.text));
      }}
      create={() => ({ id: newId(), text: '' })}
      renderItem={(row, index, set) =>
        renderItem(row.text, index, (text) => set({ id: row.id, text }))
      }
    />
  );
}
