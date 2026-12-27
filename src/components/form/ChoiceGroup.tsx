import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { FieldNote, hasNote } from './FieldNote';

export interface Choice<T extends string> {
  value: T;
  label: ReactNode;
}

export interface ChoiceGroupProps<T extends string> {
  legend: ReactNode;
  item?: string;
  /** Plain-language explanation shown under the legend, before the options. */
  description?: ReactNode;
  hint?: ReactNode;
  error?: string;
  warning?: string;
  options: ReadonlyArray<Choice<T>>;
  value: T | null;
  onChange: (value: T) => void;
  onBlur?: () => void;
  /** Minimum column width hint; options wrap to fit the card. */
  columns?: 2 | 3;
  className?: string;
}

/**
 * Pick one option, shown as large tappable tiles (the form's tick boxes). Native radios keep
 * keyboard (arrow keys) and screen reader behaviour.
 */
export function ChoiceGroup<T extends string>({
  legend,
  item,
  description,
  hint,
  error,
  warning,
  options,
  value,
  onChange,
  onBlur,
  columns = 2,
  className,
}: ChoiceGroupProps<T>) {
  const name = useId();
  const noteId = `${name}-note`;
  const descriptionId = `${name}-description`;
  const describedBy =
    [description ? descriptionId : '', hasNote({ error, warning, hint }) ? noteId : '']
      .filter(Boolean)
      .join(' ') || undefined;
  return (
    <fieldset
      className={cn('min-w-0', className)}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.();
      }}
    >
      <legend className="mb-1.5 text-sm font-semibold wrap-anywhere">
        {item && (
          <span className="text-support mr-1.5 font-normal tabular-nums" aria-hidden>
            {item}
          </span>
        )}
        {legend}
      </legend>
      {description && (
        <p id={descriptionId} className="text-support mb-3 text-sm">
          {description}
        </p>
      )}
      <div
        className={cn('grid gap-2', columns === 3 ? 'grid-cols-2 @md:grid-cols-3' : 'grid-cols-2')}
      >
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'flex min-h-12 min-w-0 cursor-pointer items-center gap-3 rounded-lg border px-3',
              'has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2',
              value === o.value
                ? 'border-line-brand bg-brand-weak text-brand-text font-semibold'
                : 'border-line-strong hover:bg-hover',
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="size-5 shrink-0 accent-[var(--color-kapwa-brand-600)] focus-visible:outline-none"
            />
            <span className="min-w-0 wrap-anywhere">{o.label}</span>
          </label>
        ))}
      </div>
      <FieldNote id={noteId} error={error} warning={warning} hint={hint} />
    </fieldset>
  );
}
