import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** The line under a field: its error, else its warning, else its hint. */
export function FieldNote({
  id,
  error,
  warning,
  hint,
}: {
  id: string;
  error?: string;
  warning?: string;
  hint?: ReactNode;
}) {
  const note = error ?? warning ?? hint;
  if (!note) return null;
  return (
    <p
      id={id}
      className={cn(
        'mt-1.5 text-sm',
        error ? 'text-danger-text' : warning ? 'text-warning-text' : 'text-support',
      )}
    >
      {note}
    </p>
  );
}

/** Whether a field has a note to point `aria-describedby` at. */
// eslint-disable-next-line react-refresh/only-export-components -- tiny helper used with the component
export const hasNote = (n: { error?: string; warning?: string; hint?: ReactNode }) =>
  !!(n.error ?? n.warning ?? n.hint);
