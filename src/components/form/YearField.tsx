import type { ReactNode } from 'react';
import { Field, inputClass } from './Field';
import { useDraftValue } from './useDraftValue';

export interface YearFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  error?: string;
  warning?: string;
  /** Shown on blur when the text is not a 4-digit year. */
  invalidMessage: string;
  /** "YYYY" or ''. */
  value: string;
  onChange: (year: string) => void;
  onBlur?: () => void;
  className?: string;
}

/**
 * A 4-digit year. Partial input stays in the field; the profile only receives a full year or ''
 * (the stored schema accepts nothing else).
 */
export function YearField({
  value,
  onChange,
  onBlur,
  invalidMessage,
  error,
  ...field
}: YearFieldProps) {
  const draft = useDraftValue({
    value,
    empty: '',
    format: (year) => year,
    parse: (text) =>
      text === '' || /^\d{4}$/.test(text) ? { ok: true, value: text } : { ok: false },
    onChange,
    normalize: (next) => next.replace(/\D/g, '').slice(0, 4),
  });

  return (
    <Field {...field} error={draft.invalid ? invalidMessage : error}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          value={draft.text}
          inputMode="numeric"
          autoComplete="off"
          placeholder="yyyy"
          maxLength={4}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onChange={(e) => draft.change(e.target.value)}
          onBlur={() => {
            draft.blur();
            onBlur?.();
          }}
          className={`${inputClass} font-mono`}
        />
      )}
    </Field>
  );
}
