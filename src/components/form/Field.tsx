import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const inputClass =
  'min-h-12 w-full rounded-lg border border-line-strong bg-surface px-3 text-strong placeholder:text-disabled focus-visible:border-line-focus aria-[invalid=true]:border-danger';

export interface FieldControl {
  id: string;
  /** Pass to the control's aria-describedby. */
  describedBy: string | undefined;
  invalid: boolean;
}

export interface FieldProps {
  label: ReactNode;
  /** Small text before the label, e.g. the item number printed on the form ("3."). */
  item?: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: (control: FieldControl) => ReactNode;
}

/** Label, control, and hint or error, wired together for screen readers. */
export function Field({ label, item, hint, error, className, children }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const describedBy = error || hint ? noteId : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {item && (
          <span className="text-support mr-1.5 font-normal tabular-nums" aria-hidden>
            {item}
          </span>
        )}
        {label}
      </label>
      {children({ id, describedBy, invalid: !!error })}
      {(error || hint) && (
        <p
          id={noteId}
          className={cn('mt-1.5 text-sm', error ? 'text-danger-text' : 'text-support')}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
