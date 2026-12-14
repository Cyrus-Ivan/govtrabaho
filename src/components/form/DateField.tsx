import type { ReactNode } from 'react';
import { autoSlash, formatDate, parseDate, type DateFormat } from '@/lib/dates';
import { Field, inputClass } from './Field';
import { useDraftValue } from './useDraftValue';

export interface DateFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  /** Error from validation (e.g. a date in the future). */
  error?: string;
  warning?: string;
  /** Shown on blur when the typed text is not a real date. */
  invalidMessage: string;
  /** ISO date (YYYY-MM-DD) or ''. */
  value: string;
  onChange: (iso: string) => void;
  onBlur?: () => void;
  /** The selected form version's format. */
  format: DateFormat;
  className?: string;
}

/**
 * A date typed in the form version's numeric format (dd/mm/yyyy or mm/dd/yyyy). The typed text is
 * kept while incomplete; the profile only ever receives a real ISO date or ''.
 */
export function DateField({
  value,
  onChange,
  onBlur,
  format,
  invalidMessage,
  error,
  ...field
}: DateFieldProps) {
  const draft = useDraftValue({
    value,
    empty: '',
    format: (iso) => formatDate(iso, format),
    parse: (text) => {
      const iso = parseDate(text, format);
      return iso === null ? { ok: false } : { ok: true, value: iso };
    },
    onChange,
    normalize: autoSlash,
    formatKey: format,
  });

  return (
    <Field {...field} error={draft.invalid ? invalidMessage : error}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          value={draft.text}
          inputMode="numeric"
          autoComplete="off"
          placeholder={format}
          maxLength={10}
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
